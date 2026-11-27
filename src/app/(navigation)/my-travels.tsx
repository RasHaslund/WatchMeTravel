import { Alert, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { examplePost } from '../../data/examples';
import Feed_Screen from '../../screens/TravelsScreen';

const myPosts = [examplePost];

export default function MinePostkortScreen() {
  const { width } = useWindowDimensions();

  return (
    <View style={ styles.container }>
      <View style={{ flex: 1 }}>
        <Feed_Screen posts={myPosts} />
      </View>
      <Pressable
        style={({ pressed }) => [
          styles.buttonAddTravel,
          { width: width * 0.4, opacity: pressed ? 0.7 : 1 },
        ]}
        onPress={() => Alert.alert('Ny rejse')}
        accessibilityRole="button"
      >
        <Text style={styles.buttonAddTravelText}>Ny rejse</Text>
      </Pressable>
    </View>
    
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  buttonAddTravel: {
    padding: 16,
    borderColor: '#b6c7ef',
    borderWidth: 2,
    borderRadius: 50,
    alignItems: 'center',
    alignSelf: 'center',
    margin: 16,
  },
  buttonAddTravelText: {
    color: '#253352',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
