import numpy as np
import tensorflow as tf
from typing import Tuple, Dict
import os
from app.config import settings


class ComplaintClassifier:
    def __init__(self):
        self.categories = [
            "Road Maintenance",
            "Water Supply",
            "Electricity",
            "Waste Management",
            "Street Lighting",
            "Drainage",
            "Public Health",
            "Parks and Recreation",
            "Traffic",
            "Other"
        ]
        self.model = None
        self.load_model()
    
    def load_model(self):
        """Load the AI model for complaint classification"""
        try:
            if os.path.exists(settings.AI_MODEL_PATH):
                self.model = tf.keras.models.load_model(settings.AI_MODEL_PATH)
            else:
                # Create a simple model if one doesn't exist
                self.model = self.create_simple_model()
        except Exception as e:
            print(f"Error loading model: {e}")
            self.model = None
    
    def create_simple_model(self):
        """Create a simple classification model"""
        model = tf.keras.Sequential([
            tf.keras.layers.Input(shape=(100,)),
            tf.keras.layers.Dense(64, activation='relu'),
            tf.keras.layers.Dropout(0.5),
            tf.keras.layers.Dense(32, activation='relu'),
            tf.keras.layers.Dense(len(self.categories), activation='softmax')
        ])
        model.compile(
            optimizer='adam',
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        return model
    
    def preprocess_text(self, text: str) -> np.ndarray:
        """Preprocess text for model input (simplified version)"""
        # In production, use proper text vectorization (TF-IDF, Word2Vec, etc.)
        # This is a simplified version using character-level features
        text_lower = text.lower()
        
        # Create a simple feature vector based on keyword presence
        features = np.zeros(100)
        
        # Road-related keywords
        road_keywords = ['road', 'pothole', 'street', 'highway', 'pavement']
        features[0:10] = sum(1 for kw in road_keywords if kw in text_lower)
        
        # Water-related keywords
        water_keywords = ['water', 'pipe', 'leak', 'supply', 'tap']
        features[10:20] = sum(1 for kw in water_keywords if kw in text_lower)
        
        # Electricity keywords
        electricity_keywords = ['electricity', 'power', 'light', 'electric', 'voltage']
        features[20:30] = sum(1 for kw in electricity_keywords if kw in text_lower)
        
        # Waste keywords
        waste_keywords = ['waste', 'garbage', 'trash', 'dump', 'litter']
        features[30:40] = sum(1 for kw in waste_keywords if kw in text_lower)
        
        # Normalize
        if features.sum() > 0:
            features = features / features.sum()
        
        return features.reshape(1, -1)
    
    def classify(self, title: str, description: str) -> Tuple[str, float]:
        """Classify complaint and return category with confidence score"""
        combined_text = f"{title} {description}"
        
        # Rule-based fallback if model is not available
        if self.model is None:
            return self.rule_based_classification(combined_text)
        
        try:
            # Preprocess text
            features = self.preprocess_text(combined_text)
            
            # Get prediction
            predictions = self.model.predict(features, verbose=0)
            category_idx = np.argmax(predictions[0])
            confidence = float(predictions[0][category_idx])
            
            return self.categories[category_idx], confidence
        except Exception as e:
            print(f"Error in classification: {e}")
            return self.rule_based_classification(combined_text)
    
    def rule_based_classification(self, text: str) -> Tuple[str, float]:
        """Simple rule-based classification as fallback"""
        text_lower = text.lower()
        
        keyword_map = {
            "Road Maintenance": ['road', 'pothole', 'street', 'highway', 'pavement', 'asphalt'],
            "Water Supply": ['water', 'pipe', 'leak', 'supply', 'tap', 'burst'],
            "Electricity": ['electricity', 'power', 'light', 'electric', 'voltage', 'outage'],
            "Waste Management": ['waste', 'garbage', 'trash', 'dump', 'litter', 'bin'],
            "Street Lighting": ['street light', 'lamp', 'lighting', 'dark', 'bulb'],
            "Drainage": ['drain', 'drainage', 'flood', 'clog', 'sewer', 'manhole'],
            "Public Health": ['health', 'hospital', 'clinic', 'sanitation', 'disease'],
            "Parks and Recreation": ['park', 'garden', 'playground', 'recreation'],
            "Traffic": ['traffic', 'signal', 'congestion', 'vehicle', 'parking'],
        }
        
        scores = {}
        for category, keywords in keyword_map.items():
            score = sum(1 for keyword in keywords if keyword in text_lower)
            if score > 0:
                scores[category] = score
        
        if scores:
            best_category = max(scores, key=scores.get)
            confidence = min(scores[best_category] / 3.0, 0.95)  # Cap at 0.95
            return best_category, confidence
        
        return "Other", 0.5


# Singleton instance
classifier = ComplaintClassifier()


def classify_complaint(title: str, description: str) -> Dict[str, any]:
    """Classify a complaint and return category with confidence"""
    category, confidence = classifier.classify(title, description)
    return {
        "category": category,
        "confidence": confidence
    }
