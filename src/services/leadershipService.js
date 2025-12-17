import { collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp, query, orderBy, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase/config';

/**
 * Add a Google Form link for interview questionnaire
 */
export const addInterviewFormLink = async (formData) => {
  try {
    // Check if user is authenticated
    if (!auth.currentUser) {
      throw new Error('You must be logged in to add form links. Please sign in and try again.');
    }

    // Validate form data
    if (!formData.title || !formData.formUrl) {
      throw new Error('Title and Form URL are required');
    }

    // Validate Google Form URL format
    const googleFormUrlPattern = /^https:\/\/(docs\.google\.com|forms\.gle)\/.*/;
    if (!googleFormUrlPattern.test(formData.formUrl)) {
      throw new Error('Please provide a valid Google Form URL');
    }

    // Save to Firestore
    const docRef = await addDoc(collection(db, 'leadershipResources'), {
      title: formData.title,
      formUrl: formData.formUrl,
      description: formData.description || '',
      category: 'interview-questionnaire',
      createdBy: auth.currentUser.uid,
      createdByEmail: auth.currentUser.email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { 
      success: true, 
      id: docRef.id
    };
  } catch (error) {
    console.error('Error adding interview form link:', error);
    if (error.message) {
      throw error;
    }
    throw new Error('Failed to add form link. Please try again.');
  }
};

/**
 * Get all interview questionnaire form links
 */
export const getInterviewFormLinks = async () => {
  try {
    const q = query(
      collection(db, 'leadershipResources'),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const links = [];
    
    querySnapshot.forEach((doc) => {
      links.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return links;
  } catch (error) {
    console.error('Error fetching interview form links:', error);
    throw error;
  }
};

/**
 * Update an interview form link
 */
export const updateInterviewFormLink = async (linkId, formData) => {
  try {
    if (!auth.currentUser) {
      throw new Error('You must be logged in to update form links.');
    }

    if (!formData.title || !formData.formUrl) {
      throw new Error('Title and Form URL are required');
    }

    // Validate Google Form URL format
    const googleFormUrlPattern = /^https:\/\/(docs\.google\.com|forms\.gle)\/.*/;
    if (!googleFormUrlPattern.test(formData.formUrl)) {
      throw new Error('Please provide a valid Google Form URL');
    }

    const docRef = doc(db, 'leadershipResources', linkId);
    await updateDoc(docRef, {
      title: formData.title,
      formUrl: formData.formUrl,
      description: formData.description || '',
      updatedAt: serverTimestamp()
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error updating interview form link:', error);
    if (error.message) {
      throw error;
    }
    throw new Error('Failed to update form link. Please try again.');
  }
};

/**
 * Delete an interview form link
 */
export const deleteInterviewFormLink = async (linkId) => {
  try {
    if (!auth.currentUser) {
      throw new Error('You must be logged in to delete form links.');
    }

    await deleteDoc(doc(db, 'leadershipResources', linkId));
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting interview form link:', error);
    throw error;
  }
};

