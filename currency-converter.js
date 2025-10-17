
const exchangeRates = {
    USD: {
        EUR: 0.85,
        GBP: 0.73,
        JPY: 110.0,
        AUD: 1.35,
        CAD: 1.25,
        CHF: 0.92,
        CNY: 6.45,
        INR: 74.5,
        KRW: 1180.0,
        MXN: 20.5,
        BRL: 5.2,
        RUB: 73.5,
        ZAR: 14.8,
        SGD: 1.35
    },
    EUR: {
        USD: 1.18,
        GBP: 0.86,
        JPY: 129.5,
        AUD: 1.59,
        CAD: 1.47,
        CHF: 1.08,
        CNY: 7.59,
        INR: 87.7,
        KRW: 1388.0,
        MXN: 24.1,
        BRL: 6.12,
        RUB: 86.5,
        ZAR: 17.4,
        SGD: 1.59
    },
    GBP: {
        USD: 1.37,
        EUR: 1.16,
        JPY: 150.7,
        AUD: 1.85,
        CAD: 1.71,
        CHF: 1.26,
        CNY: 8.84,
        INR: 102.1,
        KRW: 1616.0,
        MXN: 28.1,
        BRL: 7.13,
        RUB: 100.8,
        ZAR: 20.3,
        SGD: 1.85
    },
    JPY: {
        USD: 0.0091,
        EUR: 0.0077,
        GBP: 0.0066,
        AUD: 0.0123,
        CAD: 0.0114,
        CHF: 0.0084,
        CNY: 0.0587,
        INR: 0.677,
        KRW: 10.73,
        MXN: 0.186,
        BRL: 0.0473,
        RUB: 0.669,
        ZAR: 0.135,
        SGD: 0.0123
    }
};


function initializeRates() {
    const currencies = Object.keys(exchangeRates);
    
    currencies.forEach(baseCurrency => {
        if (!exchangeRates[baseCurrency]) {
            exchangeRates[baseCurrency] = {};
        }
        
        currencies.forEach(targetCurrency => {
            if (baseCurrency !== targetCurrency && !exchangeRates[baseCurrency][targetCurrency]) {
              
                if (exchangeRates[targetCurrency] && exchangeRates[targetCurrency][baseCurrency]) {
                    exchangeRates[baseCurrency][targetCurrency] = 1 / exchangeRates[targetCurrency][baseCurrency];
                }
            }
        });
    });
}

function getExchangeRate(from, to) {
    if (from === to) return 1;
    
    if (exchangeRates[from] && exchangeRates[from][to]) {
        return exchangeRates[from][to];
    }
    
    
    if (exchangeRates[to] && exchangeRates[to][from]) {
        return 1 / exchangeRates[to][from];
    }
    
   
    return 1;
}

function convertCurrency(direction) {
    const fromAmount = document.getElementById('fromAmount');
    const toAmount = document.getElementById('toAmount');
    const fromCurrency = document.getElementById('fromCurrency').value;
    const toCurrency = document.getElementById('toCurrency').value;
    
    if (direction === 'from') {
        const amount = parseFloat(fromAmount.value);
        if (!isNaN(amount)) {
            const rate = getExchangeRate(fromCurrency, toCurrency);
            const result = amount * rate;
            toAmount.value = result.toFixed(4).replace(/\.?0+$/, '');
        } else {
            toAmount.value = '';
        }
    } else {
        const amount = parseFloat(toAmount.value);
        if (!isNaN(amount)) {
            const rate = getExchangeRate(toCurrency, fromCurrency);
            const result = amount * rate;
            fromAmount.value = result.toFixed(4).replace(/\.?0+$/, '');
        } else {
            fromAmount.value = '';
        }
    }
    
    updateExchangeRateInfo();
}

function swapCurrencies() {
    const fromCurrency = document.getElementById('fromCurrency');
    const toCurrency = document.getElementById('toCurrency');
    const fromAmount = document.getElementById('fromAmount');
    const toAmount = document.getElementById('toAmount');
    
    const tempCurrency = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = tempCurrency;
    
   
    const tempAmount = fromAmount.value;
    fromAmount.value = toAmount.value;
    toAmount.value = tempAmount;
    
    updateExchangeRateInfo();
}

function updateExchangeRateInfo() {
    const fromCurrency = document.getElementById('fromCurrency').value;
    const toCurrency = document.getElementById('toCurrency').value;
    const rate = getExchangeRate(fromCurrency, toCurrency);
    
    const exchangeRateInfo = document.getElementById('exchangeRateInfo');
    exchangeRateInfo.innerHTML = `
        <p>1 ${fromCurrency} = ${rate.toFixed(4)} ${toCurrency}</p>
        <small>Exchange rates are approximate and for reference only</small>
    `;
}


document.addEventListener('DOMContentLoaded', function() {
    initializeRates();
    convertCurrency('from');
});