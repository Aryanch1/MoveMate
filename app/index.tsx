import { Redirect } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BoxMark } from '../lib/icons';
import { useApp } from '../lib/store';
import { palette, type } from '../lib/theme';
import { Aurora, Dots } from '../components/ui';

/** Gate: loading, then Welcome when there is no session, else Home. */
export default function Index() {
  const { ready, session } = useApp();
  if (!ready) {
    return (
      <Aurora>
        <View style={styles.center}>
          <BoxMark size={84} fill={0.6} />
          <Text style={[type.title, styles.title]}>MoveMate</Text>
          <Dots color={palette.amber} />
        </View>
      </Aurora>
    );
  }
  if (!session) return <Redirect href="/welcome" />;
  return <Redirect href="/home" />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  title: { color: palette.espresso },
});
