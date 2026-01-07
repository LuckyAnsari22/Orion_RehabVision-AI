import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card, ProgressBar, Chip } from 'react-native-paper';

/**
 * FeedbackPanel Component
 * Displays real-time feedback, accuracy, and corrections
 */
const FeedbackPanel = ({ analysis, repCount, targetReps, style }) => {
  const accuracy = analysis?.accuracy || 0;
  const corrections = analysis?.corrections || [];
  const severity = analysis?.severity || 'low';
  
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return '#FF5252';
      case 'medium': return '#FFC107';
      case 'low': return '#2196F3';
      default: return '#757575';
    }
  };
  
  const getAccuracyColor = () => {
    if (accuracy >= 90) return '#4CAF50';
    if (accuracy >= 70) return '#FFC107';
    return '#FF5252';
  };
  
  return (
    <Card style={[styles.panel, style]}>
      <Card.Content>
        {/* Accuracy Score */}
        <View style={styles.accuracyContainer}>
          <View style={styles.accuracyCircle}>
            <Text style={[styles.accuracyText, { color: getAccuracyColor() }]}>
              {accuracy}%
            </Text>
            <Text style={styles.accuracyLabel}>Accuracy</Text>
          </View>
          
          {/* Rep Counter */}
          <View style={styles.repContainer}>
            <Text style={styles.repCount}>{repCount}</Text>
            <Text style={styles.repTarget}>/ {targetReps} reps</Text>
          </View>
        </View>
        
        {/* Progress Bar */}
        <ProgressBar 
          progress={targetReps > 0 ? repCount / targetReps : 0} 
          color={getAccuracyColor()}
          style={styles.progressBar}
        />
        
        {/* Corrections */}
        {corrections.length > 0 ? (
          <View style={styles.correctionsContainer}>
            <Text style={styles.correctionsTitle}>Form Corrections:</Text>
            {corrections.map((correction, idx) => (
              <Chip
                key={idx}
                icon="alert-circle"
                style={[
                  styles.correctionBadge,
                  { backgroundColor: getSeverityColor(correction.severity) }
                ]}
                textStyle={styles.correctionText}
                onPress={() => {}}
              >
                {correction.message}
              </Chip>
            ))}
          </View>
        ) : (
          <View style={styles.perfectForm}>
            <Text style={styles.perfectIcon}>✓</Text>
            <Text style={styles.perfectText}>Perfect Form!</Text>
          </View>
        )}
        
        {/* Current Angle Display */}
        {analysis?.kneeAngle && (
          <View style={styles.angleContainer}>
            <Text style={styles.angleLabel}>Knee Angle:</Text>
            <Text style={styles.angleValue}>{analysis.kneeAngle}°</Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  panel: {
    margin: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    elevation: 4,
  },
  accuracyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 16,
  },
  accuracyCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F5F5F5',
    borderWidth: 4,
    borderColor: '#E0E0E0',
  },
  accuracyText: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  accuracyLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  repContainer: {
    alignItems: 'center',
  },
  repCount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  repTarget: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 16,
  },
  correctionsContainer: {
    marginTop: 8,
  },
  correctionsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  correctionBadge: {
    marginBottom: 8,
    marginRight: 8,
  },
  correctionText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  perfectForm: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    marginTop: 8,
  },
  perfectIcon: {
    fontSize: 32,
    color: '#4CAF50',
    marginBottom: 4,
  },
  perfectText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  angleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  angleLabel: {
    fontSize: 14,
    color: '#666',
  },
  angleValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default FeedbackPanel;
