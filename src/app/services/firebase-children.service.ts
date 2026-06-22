import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  getDoc,
  query,
  where,
  arrayUnion,
} from '@angular/fire/firestore';
import { Observable, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { Child, VaccineRecord } from './children.service';

@Injectable({ providedIn: 'root' })
export class FirebaseChildrenService {
  constructor(private firestore: Firestore) {}

  private childrenRef() {
    return collection(this.firestore, 'children');
  }

  /**
   * Get all children for the current user (Observable)
   */
  list$(): Observable<Child[]> {
    return collectionData(this.childrenRef(), { idField: 'id' }) as Observable<Child[]>;
  }

  /**
   * Get all children (Promise-based, for synchronous use)
   */
  async list(): Promise<Child[]> {
    const snapshot = await getDocs(this.childrenRef());
    return snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    } as Child));
  }

  /**
   * Get a single child by ID
   */
  async get(id: string): Promise<Child | undefined> {
    const docSnap = await getDoc(doc(this.firestore, 'children', id));
    if (docSnap.exists()) {
      return { ...docSnap.data(), id: docSnap.id } as Child;
    }
    return undefined;
  }

  /**
   * Create a new child
   */
  async create(data: Omit<Child, 'id'>): Promise<Child> {
    const docRef = await addDoc(this.childrenRef(), {
      ...data,
      vaccines: data.vaccines || [],
      createdAt: new Date().toISOString(),
    });
    return {
      id: docRef.id,
      ...data,
      vaccines: data.vaccines || [],
    } as Child;
  }

  /**
   * Update a child
   */
  async update(id: string, data: Partial<Child>): Promise<void> {
    await updateDoc(doc(this.firestore, 'children', id), {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  }

  /**
   * Delete a child
   */
  async remove(id: string): Promise<void> {
    await deleteDoc(doc(this.firestore, 'children', id));
  }

  /**
   * Add a vaccine to a child
   */
  async addVaccine(childId: string, vaccine: Omit<VaccineRecord, 'id'>): Promise<VaccineRecord | undefined> {
    const child = await this.get(childId);
    if (!child) {
      return undefined;
    }

    const vaccineRecord: VaccineRecord = {
      id: Date.now().toString(),
      ...vaccine,
    };

    const updatedVaccines = [...(child.vaccines || []), vaccineRecord];
    await this.update(childId, { vaccines: updatedVaccines });

    return vaccineRecord;
  }

  /**
   * Remove a child (alias for delete)
   */
  async removeChild(id: string): Promise<void> {
    await this.remove(id);
  }
}
