import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonicModule, ToastController } from '@ionic/angular';
import { ChildrenService, Child } from '../services/children.service';
import { FirebaseChildrenService } from '../services/firebase-children.service';
import { USE_FIREBASE } from '../config/firebase.config';

interface VaccineCampaign {
  title: string;
  description: string;
  dates: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [CommonModule, IonicModule, RouterLink],
})
export class HomePage implements OnInit {
  children: Child[] = [];

  campaigns: VaccineCampaign[] = [
    {
      title: 'Campanha de Multivacinação',
      description: 'Reforce as vacinas de rotina para crianças de 0 a 5 anos.',
      dates: '01/07 - 31/07',
    },
    {
      title: 'Influenza em atenção',
      description: 'Proteja a família com a vacinação contra gripe.',
      dates: '10/07 - 25/07',
    },
    {
      title: 'Atualize a caderneta',
      description: 'Verifique doses pendentes e mantenha o histórico completo.',
      dates: 'Sempre disponível',
    },
  ];

  constructor(
    private childrenService: ChildrenService,
    private firebaseChildrenService: FirebaseChildrenService,
    private toastCtrl: ToastController
  ) {}

  ngOnInit() {
    this.loadChildren();
  }

  ionViewWillEnter() {
    this.loadChildren();
  }

  private async loadChildren() {
    try {
      if (USE_FIREBASE) {
        this.children = await this.firebaseChildrenService.list();
      } else {
        this.children = this.childrenService.list();
      }
    } catch (error) {
      console.error('Erro ao carregar crianças:', error);
      this.children = [];
    }
  }

  async deleteChild(id: string, event?: Event) {
    event?.stopPropagation();
    try {
      if (USE_FIREBASE) {
        await this.firebaseChildrenService.remove(id);
      } else {
        this.childrenService.remove(id);
      }
      await this.loadChildren();
      const toast = await this.toastCtrl.create({
        message: 'Criança removida',
        duration: 2000,
        color: 'warning',
      });
      await toast.present();
    } catch (error) {
      console.error('Erro ao remover criança:', error);
    }
  }

  get totalChildren() {
    return this.children.length;
  }

  get totalVaccines() {
    return this.children.reduce((sum, child) => sum + child.vaccines.length, 0);
  }

  get appliedVaccines() {
    return this.children.reduce((sum, child) => sum + child.vaccines.filter((v) => v.applied).length, 0);
  }

  get pendingVaccines() {
    return this.totalVaccines - this.appliedVaccines;
  }

  get coveragePercent() {
    return this.totalVaccines ? Math.round((this.appliedVaccines / this.totalVaccines) * 100) : 0;
  }

  getChildStatus(child: Child) {
    if (!child.vaccines.length) {
      return 'Sem vacinas';
    }
    const pending = child.vaccines.filter((v) => !v.applied).length;
    return pending === 0 ? 'Em dia' : 'Pendente';
  }

  getChildStatusColor(child: Child) {
    const status = this.getChildStatus(child);
    if (status === 'Em dia') return 'success';
    if (status === 'Pendente') return 'warning';
    return 'medium';
  }
}
