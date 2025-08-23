import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, Button } from 'react-native-paper';
import { useApp } from '../../contexts/AppContext';
import { COLORS, SPACING, TYPOGRAPHY } from '@/shared/constants';

const DashboardScreen: React.FC = () => {
  const { state, signOut } = useApp();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          Welcome back, {state.user?.firstName}!
        </Text>
        <Text style={styles.subtitle}>
          Here's your social media overview
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Card.Content>
            <Text style={styles.statNumber}>24</Text>
            <Text style={styles.statLabel}>Posts This Month</Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content>
            <Text style={styles.statNumber}>5.2K</Text>
            <Text style={styles.statLabel}>Total Engagement</Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Scheduled Posts</Text>
          </Card.Content>
        </Card>

        <Card style={styles.statCard}>
          <Card.Content>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Connected Accounts</Text>
          </Card.Content>
        </Card>
      </View>

      <Card style={styles.actionCard}>
        <Card.Content>
          <Text style={styles.cardTitle}>Quick Actions</Text>
          <View style={styles.actionButtons}>
            <Button mode="contained" style={styles.actionButton}>
              Create Post
            </Button>
            <Button mode="outlined" style={styles.actionButton}>
              Schedule Content
            </Button>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.actionCard}>
        <Card.Content>
          <Text style={styles.cardTitle}>Recent Activity</Text>
          <Text style={styles.activityText}>
            • Instagram post published 2 hours ago
          </Text>
          <Text style={styles.activityText}>
            • LinkedIn article scheduled for tomorrow
          </Text>
          <Text style={styles.activityText}>
            • Twitter thread draft saved
          </Text>
        </Card.Content>
      </Card>

      <Button
        mode="outlined"
        onPress={handleSignOut}
        style={styles.signOutButton}
      >
        Sign Out
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background
  },
  header: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md
  },
  welcomeText: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.text,
    marginBottom: SPACING.xs
  },
  subtitle: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.textSecondary
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg
  },
  statCard: {
    width: '48%',
    marginBottom: SPACING.md,
    marginRight: '2%'
  },
  statNumber: {
    fontSize: TYPOGRAPHY.sizes.xxl,
    fontWeight: TYPOGRAPHY.weights.bold,
    color: COLORS.primary,
    textAlign: 'center'
  },
  statLabel: {
    fontSize: TYPOGRAPHY.sizes.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs
  },
  actionCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg
  },
  cardTitle: {
    fontSize: TYPOGRAPHY.sizes.lg,
    fontWeight: TYPOGRAPHY.weights.semibold,
    color: COLORS.text,
    marginBottom: SPACING.md
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  actionButton: {
    flex: 1,
    marginHorizontal: SPACING.xs
  },
  activityText: {
    fontSize: TYPOGRAPHY.sizes.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    lineHeight: 20
  },
  signOutButton: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl
  }
});

export default DashboardScreen;