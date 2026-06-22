import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IonicModule, LoadingController, ToastController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { ChildrenService, VaccineRecord, Child } from '../services/children.service';
import { FirebaseChildrenService } from '../services/firebase-children.service';
import { USE_FIREBASE } from '../config/firebase.config';

@Component({
  selector: 'app-vaccine-form',
  standalone: true,
  templateUrl: './vaccine-form.component.html',
  styleUrls: ['./vaccine-form.component.scss'],
  imports: [CommonModule, IonicModule, ReactiveFormsModule],
})
export class VaccineFormComponent implements OnInit {
  form: FormGroup;
  childId?: string;
  child?: Child;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private childrenService: ChildrenService,
    private firebaseChildrenService: FirebaseChildrenService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      datePlanned: [''],
      applied: [false],
    });
  }

  ngOnInit() {
    this.childId = this.route.snapshot.paramMap.get('id') ?? undefined;
    if (this.childId) {
      this.loadChild();
    }
  }

  private async loadChild() {
    try {
      if (USE_FIREBASE) {
        this.child = await this.firebaseChildrenService.get(this.childId!);
      } else {
        this.child = this.childrenService.get(this.childId!);
      }
    } catch (error) {
      console.error('Erro ao carregar criança:', error);
    }
  }

  async submit() {
    if (this.submitting) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const loading = await this.loadingCtrl.create({ message: 'Salvando...' });
    await loading.present();
    try {
      const value = this.form.value as Omit<VaccineRecord, 'id'>;
      if (this.childId) {
        if (USE_FIREBASE) {
          await this.firebaseChildrenService.addVaccine(this.childId, value);
        } else {
          this.childrenService.addVaccine(this.childId, value);
        }

        await loading.dismiss();
        const t = await this.toastCtrl.create({ message: 'Vacina salva', duration: 2000, color: 'success' });
        await t.present();
        await this.router.navigate([`/children/${this.childId}`]);
        return;
      }
      await loading.dismiss();
      const t = await this.toastCtrl.create({ message: 'Selecione uma criança para adicionar vacinas', duration: 3000, color: 'warning' });
      await t.present();
      await this.router.navigate(['/home']);
    } catch (e) {
      await loading.dismiss();
      const t = await this.toastCtrl.create({ message: 'Erro ao salvar vacina', duration: 3000, color: 'danger' });
      await t.present();
    } finally {
      this.submitting = false;
    }
  }
}
