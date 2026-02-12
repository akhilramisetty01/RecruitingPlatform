import { collection, addDoc, getDocs, doc, getDoc, updateDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Get all job positions
 */
export const getJobPositions = async () => {
  try {
    const positionsRef = collection(db, 'jobPositions');
    const q = query(positionsRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const positions = [];
    querySnapshot.forEach((doc) => {
      positions.push({ id: doc.id, ...doc.data() });
    });
    
    return positions;
  } catch (error) {
    console.error('Error getting job positions:', error);
    throw error;
  }
};

/**
 * Get a single job position by ID
 */
export const getJobPosition = async (positionId) => {
  try {
    const docRef = doc(db, 'jobPositions', positionId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error('Position not found');
    }
  } catch (error) {
    console.error('Error getting job position:', error);
    throw error;
  }
};

/**
 * Add a new job position
 */
export const addJobPosition = async (positionData) => {
  try {
    const docRef = await addDoc(collection(db, 'jobPositions'), {
      ...positionData,
      applicantsCount: 0,
      createdAt: serverTimestamp()
    });
    
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error adding job position:', error);
    throw error;
  }
};

/**
 * Update a job position
 */
export const updateJobPosition = async (positionId, positionData) => {
  try {
    const docRef = doc(db, 'jobPositions', positionId);
    await updateDoc(docRef, {
      ...positionData,
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error updating job position:', error);
    throw error;
  }
};

