import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#667eea',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: 'Arkangel',
            headerShown: false
          }}
        />
        <Stack.Screen
          name="dashboard"
          options={{ title: 'Dashboard' }}
        />
        <Stack.Screen
          name="children"
          options={{ title: 'Children' }}
        />
        <Stack.Screen
          name="devices"
          options={{ title: 'Devices' }}
        />
        <Stack.Screen
          name="rules"
          options={{ title: 'Rules' }}
        />
        <Stack.Screen
          name="activity"
          options={{ title: 'Activity' }}
        />
      </Stack>
    </>
  );
}
