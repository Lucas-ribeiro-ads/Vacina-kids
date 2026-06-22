import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonicModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonList, IonItem, IonLabel, ToastController } from '@ionic/angular';
import { ChildrenService, Child } from '../services/children.service';
import { FirebaseChildrenService } from '../services/firebase-children.service';
import { USE_FIREBASE } from '../config/firebase.config';

@Component({
  selector: 'app-child-detail',
  standalone: true,
  templateUrl: './child-detail.page.html',
  styleUrls: ['./child-detail.page.scss'],
  imports: [CommonModule, IonicModule, RouterLink],
})
export class ChildDetailPage implements OnInit {
  child?: Child;

  constructor(
    private route: ActivatedRoute,
    private childrenService: ChildrenService,
    private firebaseChildrenService: FirebaseChildrenService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    this.loadChild();
  }

  ionViewWillEnter() {
    this.loadChild();
  }

  private async loadChild() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      try {
        if (USE_FIREBASE) {
          this.child = await this.firebaseChildrenService.get(id);
        } else {
          this.child = this.childrenService.get(id);
        }
      } catch (error) {
        console.error('Erro ao carregar criança:', error);
      }
    }
  }

  get appliedCount() {
    return this.child?.vaccines.filter((v) => v.applied).length ?? 0;
  }

  get pendingCount() {
    return this.child?.vaccines.filter((v) => !v.applied).length ?? 0;
  }

  async deleteChild() {
    if (!this.child) return;
    try {
      if (USE_FIREBASE) {
        await this.firebaseChildrenService.remove(this.child.id);
      } else {
        this.childrenService.remove(this.child.id);
      }
      const toast = await this.toastCtrl.create({ message: 'Criança removida', duration: 2000, color: 'warning' });
      await toast.present();
      this.router.navigate(['/home']);
    } catch (error) {
      console.error('Erro ao remover criança:', error);
    }
  }
}
