import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, LoadingController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { ChildrenService, Child } from '../services/children.service';
import { FirebaseChildrenService } from '../services/firebase-children.service';
import { USE_FIREBASE } from '../config/firebase.config';

@Component({
  selector: 'app-child-form',
  standalone: true,
  templateUrl: './child-form.component.html',
  styleUrls: ['./child-form.component.scss'],
  imports: [CommonModule, IonicModule, ReactiveFormsModule],
})
export class ChildFormComponent implements OnInit {
  form: FormGroup;
  child?: Child;
  childId?: string;
  editing = false;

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
      age: [0, [Validators.required, Validators.min(0)]],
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

      if (this.child) {
        this.editing = true;
        this.form.patchValue({ name: this.child.name, age: this.child.age });
      }
    } catch (error) {
      console.error('Erro ao carregar criança:', error);
    }
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.save();
  }

  private async save() {
    const loading = await this.loadingCtrl.create({ message: 'Salvando...' });
    await loading.present();
    try {
      const value = this.form.value;
      const payload: Omit<Child, 'id'> = {
        name: String(value.name || ''),
        age: Number(value.age || 0),
        vaccines: this.child?.vaccines ?? [],
      };

      if (this.editing && this.childId) {
        if (USE_FIREBASE) {
          await this.firebaseChildrenService.update(this.childId, payload);
        } else {
          this.childrenService.update(this.childId, payload);
        }
      } else {
        if (USE_FIREBASE) {
          await this.firebaseChildrenService.create(payload);
        } else {
          this.childrenService.create(payload);
        }
      }

      await loading.dismiss();
      const toast = await this.toastCtrl.create({
        message: this.editing ? 'Criança atualizada' : 'Criança salva',
        duration: 2000,
        color: 'success',
      });
      await toast.present();
      this.router.navigate(['/home']);
    } catch (e) {
      await loading.dismiss();
      const toast = await this.toastCtrl.create({ message: 'Erro ao salvar', duration: 3000, color: 'danger' });
      await toast.present();
    }
  }
}
