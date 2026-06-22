import { Injectable } from '@angular/core';

export interface VaccineRecord {
  id: string;
  name: string;
  datePlanned: string;
  applied: boolean;
}

export interface Child {
  id: string;
  name: string;
  age: number;
  vaccines: VaccineRecord[];
}

@Injectable({ providedIn: 'root' })
export class ChildrenService {
  private key = 'cv_children_v1';

  list(): Child[] {
    const raw = localStorage.getItem(this.key);
    return raw ? JSON.parse(raw) as Child[] : [];
  }

  get(id: string): Child | undefined {
    return this.list().find(c => c.id === id);
  }

  create(data: Omit<Child, 'id'>): Child {
    const children = this.list();
    const child: Child = { id: Date.now().toString(), ...data } as Child;
    children.push(child);
    localStorage.setItem(this.key, JSON.stringify(children));
    return child;
  }

  update(id: string, data: Partial<Child>): Child | undefined {
    const children = this.list();
    const idx = children.findIndex(c => c.id === id);
    if (idx === -1) return undefined;
    const updated = { ...children[idx], ...data } as Child;
    children[idx] = updated;
    localStorage.setItem(this.key, JSON.stringify(children));
    return updated;
  }

  addVaccine(childId: string, vaccine: Omit<VaccineRecord, 'id'>): VaccineRecord | undefined {
    const child = this.get(childId);
    if (!child) return undefined;
    const record: VaccineRecord = { id: Date.now().toString(), ...vaccine };
    child.vaccines = [...(child.vaccines || []), record];
    this.update(childId, { vaccines: child.vaccines });
    return record;
  }

  remove(id: string) {
    this.removeChild(id);
  }

  removeChild(id: string) {
    const children = this.list().filter(c => c.id !== id);
    localStorage.setItem(this.key, JSON.stringify(children));
  }
}
