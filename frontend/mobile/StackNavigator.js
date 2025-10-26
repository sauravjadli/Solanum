import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import HomeScreen from "./components/HomeScreen";
import Predict from "./components/Predict";

const StackNavigator = () => {
    const Stack = createNativeStackNavigator();

    return (
        <NavigationContainer>
            <Stack.Navigator>
                <Stack.Screen
                    name="Home"
                    component={HomeScreen}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="Predict"
                    component={Predict}
                    options={{ headerShown: true, headerTitle:'Predictor' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default StackNavigator;