/*
  WildGuard Arduino Controller
  Receives trigger byte '1' from Python over Serial (9600 baud)
  Activates a buzzer (Pin 13) and strobing LED (Pin 2)
*/

const int BUZZER_PIN = 13;
const int LED_PIN = 2;

const int STROBE_DURATION_MS = 3000; // Keep deterrent active for 3 seconds
const int TOGGLE_INTERVAL_MS = 150;  // Strobe speed

void setup() {
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  
  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(LED_PIN, LOW);
  
  Serial.begin(9600);
}

void loop() {
  if (Serial.available() > 0) {
    char val = Serial.read();
    
    if (val == '1') {
      // Trigger deterrent sequence
      unsigned long startTime = millis();
      boolean state = HIGH;
      
      while (millis() - startTime < STROBE_DURATION_MS) {
        digitalWrite(BUZZER_PIN, HIGH); // Continuous buzzer tone
        digitalWrite(LED_PIN, state);
        
        state = !state; // Toggle LED
        delay(TOGGLE_INTERVAL_MS);
      }
      
      // Turn off everything after sequence
      digitalWrite(BUZZER_PIN, LOW);
      digitalWrite(LED_PIN, LOW);
    }
  }
}
