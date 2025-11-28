class RSA {
    constructor() {
        this.publicKey = null;
        this.privateKey = null;
    }

    // Перевірка на просте число
    isPrime(num) {
        if (num < 2) return false;
        for (let i = 2; i <= Math.sqrt(num); i++) {
            if (num % i === 0) return false;
        }
        return true;
    }

    // Генерація випадкового простого числа в діапазоні
    generatePrime(min, max) {
        let prime = Math.floor(Math.random() * (max - min + 1)) + min;
        while (!this.isPrime(prime)) {
            prime = Math.floor(Math.random() * (max - min + 1)) + min;
        }
        return prime;
    }

    // Обчислення НСД
    gcd(a, b) {
        while (b !== 0) {
            let temp = b;
            b = a % b;
            a = temp;
        }
        return a;
    }

    // Розширений алгоритм Евкліда
    extendedGCD(a, b) {
        if (b === 0) {
            return [a, 1, 0];
        }
        const [gcd, x1, y1] = this.extendedGCD(b, a % b);
        const x = y1;
        const y = x1 - Math.floor(a / b) * y1;
        return [gcd, x, y];
    }

    // Обчислення модульного оберненого
    modInverse(e, phi) {
        const [gcd, x] = this.extendedGCD(e, phi);
        if (gcd !== 1) {
            throw new Error('Модульне обернене не існує');
        }
        return ((x % phi) + phi) % phi;
    }

    // Модульне піднесення до степеня
    modPow(base, exp, mod) {
        let result = 1;
        base = base % mod;
        while (exp > 0) {
            if (exp % 2 === 1) {
                result = (result * base) % mod;
            }
            exp = Math.floor(exp / 2);
            base = (base * base) % mod;
        }
        return result;
    }

    // Генерація RSA ключів
    generateKeys() {
        logToConsole('Початок генерації RSA ключів...', 'info');
        
        const p = this.generatePrime(50, 150);
        logToConsole(`Згенеровано просте число p = ${p}`, 'info');
        
        const q = this.generatePrime(50, 150);
        logToConsole(`Згенеровано просте число q = ${q}`, 'info');
        
        const n = p * q;
        logToConsole(`Обчислено n = p × q = ${n}`, 'info');
        
        const phi = (p - 1) * (q - 1);
        logToConsole(`Обчислено φ(n) = (p-1) × (q-1) = ${phi}`, 'info');
        
        let e = 65537;
        if (e >= phi) {
            e = 3;
            while (this.gcd(e, phi) !== 1) {
                e += 2;
            }
        }
        logToConsole(`Вибрано публічну експоненту e = ${e}`, 'info');
        
        const d = this.modInverse(e, phi);
        logToConsole(`Обчислено приватну експоненту d = ${d}`, 'info');
        
        this.publicKey = { e, n };
        this.privateKey = { d, n };
        
        logToConsole('✓ RSA ключі успішно згенеровано!', 'success');
        
        return {
            publicKey: this.publicKey,
            privateKey: this.privateKey
        };
    }

    // Шифрування повідомлення
    encrypt(message) {
        if (!this.publicKey) {
            throw new Error('Публічний ключ не згенеровано');
        }
        
        logToConsole('Початок процесу шифрування...', 'info');
        logToConsole(`Оригінальне повідомлення: "${message}"`, 'info');
        
        const { e, n } = this.publicKey;
        const encrypted = [];
        
        for (let i = 0; i < message.length; i++) {
            const charCode = message.charCodeAt(i);
            const encryptedChar = this.modPow(charCode, e, n);
            encrypted.push(encryptedChar);
        }
        
        logToConsole(`Зашифровано ${message.length} символів`, 'info');
        logToConsole('✓ Шифрування завершено!', 'success');
        
        return encrypted.join(',');
    }

    // Розшифрування повідомлення
    decrypt(encryptedMessage) {
        if (!this.privateKey) {
            throw new Error('Приватний ключ не згенеровано');
        }
        
        logToConsole('Початок процесу розшифрування...', 'info');
        
        const { d, n } = this.privateKey;
        const encryptedArray = encryptedMessage.split(',').map(num => parseInt(num));
        let decrypted = '';
        
        for (let i = 0; i < encryptedArray.length; i++) {
            const decryptedChar = this.modPow(encryptedArray[i], d, n);
            decrypted += String.fromCharCode(decryptedChar);
        }
        
        logToConsole(`Розшифровано ${encryptedArray.length} символів`, 'info');
        logToConsole(`Розшифроване повідомлення: "${decrypted}"`, 'info');
        logToConsole('✓ Розшифрування завершено!', 'success');
        
        return decrypted;
    }
}

// Логування в консоль
function logToConsole(message, type = 'info') {
    const consoleEl = document.getElementById('console');
    const time = new Date().toLocaleTimeString();
    const line = document.createElement('div');
    line.className = `console-line console-${type}`;
    line.innerHTML = `<span class="console-time">[${time}]</span>${message}`;
    consoleEl.appendChild(line);
    consoleEl.scrollTop = consoleEl.scrollHeight;
}

// Ініціалізація
const rsa = new RSA();

document.getElementById('generateKeys').addEventListener('click', () => {
    try {
        const keys = rsa.generateKeys();
        const keyDisplay = document.getElementById('keyDisplay');
        keyDisplay.innerHTML = `
            <div class="key-item">
                <strong>Публічний ключ (e, n):</strong>
                <code>e = ${keys.publicKey.e}, n = ${keys.publicKey.n}</code>
            </div>
            <div class="key-item">
                <strong>Приватний ключ (d, n):</strong>
                <code>d = ${keys.privateKey.d}, n = ${keys.privateKey.n}</code>
            </div>
        `;
    } catch (error) {
        logToConsole(`Помилка генерації ключів: ${error.message}`, 'error');
    }
});

document.getElementById('encryptBtn').addEventListener('click', () => {
    try {
        const message = document.getElementById('messageInput').value;
        if (!message) {
            logToConsole('Будь ласка, введіть повідомлення для шифрування', 'warning');
            return;
        }
        if (!rsa.publicKey) {
            logToConsole('Будь ласка, спочатку згенеруйте RSA ключі', 'warning');
            return;
        }
        const encrypted = rsa.encrypt(message);
        document.getElementById('resultOutput').value = encrypted;
    } catch (error) {
        logToConsole(`Помилка під час шифрування: ${error.message}`, 'error');
    }
});

document.getElementById('decryptBtn').addEventListener('click', () => {
    try {
        const encrypted = document.getElementById('messageInput').value;
        if (!encrypted) {
            logToConsole('Будь ласка, введіть зашифроване повідомлення для розшифрування', 'warning');
            return;
        }
        if (!rsa.privateKey) {
            logToConsole('Будь ласка, спочатку згенеруйте RSA ключі', 'warning');
            return;
        }
        const decrypted = rsa.decrypt(encrypted);
        document.getElementById('resultOutput').value = decrypted;
    } catch (error) {
        logToConsole(`Помилка під час розшифрування: ${error.message}`, 'error');
    }
});

document.getElementById('clearBtn').addEventListener('click', () => {
    document.getElementById('messageInput').value = '';
    document.getElementById('resultOutput').value = '';
    logToConsole('Поля введення та виведення очищено', 'info');
});

document.getElementById('clearConsole').addEventListener('click', () => {
    document.getElementById('console').innerHTML = '';
});

// Початковий лог
logToConsole('Інструмент шифрування RSA ініціалізовано', 'success');
logToConsole('Натисніть "Згенерувати RSA ключі" для початку роботи', 'info');