import React from 'react';
import { View, Text } from 'react-native';

const Placeholder = ({ title }: { title: string }) => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
    <Text style={{ fontSize: 24, color: '#888' }}>{title} (Em breve)</Text>
  </View>
);

export default Placeholder;
