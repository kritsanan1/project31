import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Title, Paragraph, useTheme } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

const HomeScreen = () => {
  const theme = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Title style={[styles.headerTitle, { color: theme.colors.onSurface }]}>Social Media Dashboard</Title>
        <Paragraph style={[styles.headerSubtitle, { color: theme.colors.onSurfaceVariant }]}>
          Overview of your social media activity.
        </Paragraph>

        <View style={styles.cardContainer}>
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Ionicons name="megaphone-outline" size={24} color={theme.colors.primary} />
                <Title style={styles.cardTitle}>Total Posts</Title>
              </View>
              <Paragraph style={styles.cardValue}>125</Paragraph>
              <Paragraph style={styles.cardDescription}>Posts published this month</Paragraph>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Ionicons name="calendar-outline" size={24} color={theme.colors.secondary} />
                <Title style={styles.cardTitle}>Upcoming Posts</Title>
              </View>
              <Paragraph style={styles.cardValue}>7</Paragraph>
              <Paragraph style={styles.cardDescription}>Scheduled for next week</Paragraph>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Ionicons name="trending-up-outline" size={24} color={theme.colors.tertiary} />
                <Title style={styles.cardTitle}>Engagement Rate</Title>
              </View>
              <Paragraph style={styles.cardValue}>4.2%</Paragraph>
              <Paragraph style={styles.cardDescription}>Average across all platforms</Paragraph>
            </Card.Content>
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  cardContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48%', // Approximately half width for two cards per row
    marginBottom: 16,
    elevation: 2, // Shadow for Android
    shadowOffset: { width: 0, height: 1 }, // Shadow for iOS
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 12,
    color: '#666',
  },
});

export default HomeScreen;