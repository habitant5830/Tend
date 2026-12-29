npx cap sync android
cd android && ./gradlew assembleDebug
cd ~/Documents/Projects/Tend
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
