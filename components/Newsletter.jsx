import { useState } from 'react';
import firebase from 'firebase/app';
import 'firebase/firestore';

const NewsletterSubscription = () => {
  const [email, setEmail] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const firebaseConfig = {
        // Add your Firebase configuration here
      };

      // Initialize Firebase
      if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }

      const db = firebase.firestore();
      const subscribersRef = db.collection('subscribers');

      // Save the email to Firebase
      await subscribersRef.add({
        email,
        subscribedAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      // Reset the input field
      setEmail('');
      console.log('Successfully subscribed!');
    } catch (error) {
      console.error('Error subscribing:', error);
    }
  };

  return (
    <div>
      <h2>Subscribe to Our Newsletter</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button type="submit">Subscribe</button>
      </form>
    </div>
  );
};

export default NewsletterSubscription;