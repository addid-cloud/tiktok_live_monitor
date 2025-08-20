#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <Servo.h>

// ---------- KONFIGURASI WIFI ----------
const char* ssid = "Mancing-Mania";
const char* password = "mantap123";

// ---------- WEBSERVER ----------
ESP8266WebServer server(80);

// ---------- SERVO / OUTPUT ----------
Servo servos[9]; // 9 output
const int servoPins[9] = {D1, D2, D3, D4, D5, D6, D7, D8, D9};

// ---------- INISIALISASI ----------
void triggerServo(int index) {
  if (index < 0 || index > 8) return;
  Serial.println("⚡ Trigger servo pin " + String(servoPins[index]));
  servos[index].write(180);
  delay(1000);
  servos[index].write(0);
  delay(1000);
  servos[index].write(90); // posisi tengah
}

// ---------- HANDLER HTTP ----------
void handleTrigger() {
  if (server.hasArg("pin")) {
    String pin = server.arg("pin");
    int index = -1;

    // mapping nama pin D1-D9 ke index array
    for (int i = 0; i < 9; i++) {
      if (pin == ("D" + String(i + 1))) {
        index = i;
        break;
      }
    }

    if (index != -1) {
      triggerServo(index);
      server.send(200, "text/plain", "ESP32 triggered pin " + pin);
    } else {
      server.send(400, "text/plain", "Pin tidak dikenali");
    }

  } else {
    server.send(400, "text/plain", "Parameter 'pin' tidak ditemukan");
  }
}

// ---------- SETUP ----------
void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  Serial.print("Menghubungkan ke WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());

  // Setup 9 servo
  for (int i = 0; i < 9; i++) {
    servos[i].attach(servoPins[i]);
    servos[i].write(90); // posisi tengah
  }

  // Endpoint trigger
  server.on("/trigger", handleTrigger);

  server.begin();
  Serial.println("Web server aktif");
}

void loop() {
  server.handleClient();
}
