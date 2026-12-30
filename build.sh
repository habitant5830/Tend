npm run build
npx cap sync android

cd android && ./gradlew assembleDebug

cd ..
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
