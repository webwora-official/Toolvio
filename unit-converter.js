
const conversions = {
    length: {
        m: 1,
        km: 1000,
        cm: 0.01,
        mm: 0.001,
        ft: 0.3048,
        in: 0.0254,
        yd: 0.9144,
        mi: 1609.34
    },
    weight: {
        kg: 1,
        g: 0.001,
        lb: 0.453592,
        oz: 0.0283495,
        t: 1000,
        st: 6.35029
    },
    area: {
        m2: 1,
        km2: 1000000,
        cm2: 0.0001,
        ft2: 0.092903,
        in2: 0.00064516,
        ac: 4046.86,
        ha: 10000
    },
    volume: {
        l: 1,
        ml: 0.001,
        gal: 3.78541,
        qt: 0.946353,
        pt: 0.473176,
        cup: 0.236588,
        fl_oz: 0.0295735,
        m3: 1000
    }
};

function switchTab(category) {
    
    document.querySelectorAll('.converter-section').forEach(section => {
        section.style.display = 'none';
    });
    
   
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    

    document.getElementById(category).style.display = 'block';
    event.target.classList.add('active');
}

function convertLength(direction) {
    const fromInput = document.getElementById('lengthFrom');
    const toInput = document.getElementById('lengthTo');
    const fromUnit = document.getElementById('lengthFromUnit').value;
    const toUnit = document.getElementById('lengthToUnit').value;
    
    if (direction === 'from') {
        const value = parseFloat(fromInput.value);
        if (!isNaN(value)) {
            const meters = value * conversions.length[fromUnit];
            const result = meters / conversions.length[toUnit];
            toInput.value = result.toFixed(6).replace(/\.?0+$/, '');
        } else {
            toInput.value = '';
        }
    } else {
        const value = parseFloat(toInput.value);
        if (!isNaN(value)) {
            const meters = value * conversions.length[toUnit];
            const result = meters / conversions.length[fromUnit];
            fromInput.value = result.toFixed(6).replace(/\.?0+$/, '');
        } else {
            fromInput.value = '';
        }
    }
}

function convertWeight(direction) {
    const fromInput = document.getElementById('weightFrom');
    const toInput = document.getElementById('weightTo');
    const fromUnit = document.getElementById('weightFromUnit').value;
    const toUnit = document.getElementById('weightToUnit').value;
    
    if (direction === 'from') {
        const value = parseFloat(fromInput.value);
        if (!isNaN(value)) {
            const kg = value * conversions.weight[fromUnit];
            const result = kg / conversions.weight[toUnit];
            toInput.value = result.toFixed(6).replace(/\.?0+$/, '');
        } else {
            toInput.value = '';
        }
    } else {
        const value = parseFloat(toInput.value);
        if (!isNaN(value)) {
            const kg = value * conversions.weight[toUnit];
            const result = kg / conversions.weight[fromUnit];
            fromInput.value = result.toFixed(6).replace(/\.?0+$/, '');
        } else {
            fromInput.value = '';
        }
    }
}

function convertTemperature(direction) {
    const fromInput = document.getElementById('tempFrom');
    const toInput = document.getElementById('tempTo');
    const fromUnit = document.getElementById('tempFromUnit').value;
    const toUnit = document.getElementById('tempToUnit').value;
    
    if (direction === 'from') {
        const value = parseFloat(fromInput.value);
        if (!isNaN(value)) {
            let celsius;
            
         
            switch (fromUnit) {
                case 'c': celsius = value; break;
                case 'f': celsius = (value - 32) * 5/9; break;
                case 'k': celsius = value - 273.15; break;
            }
         
            let result;
            switch (toUnit) {
                case 'c': result = celsius; break;
                case 'f': result = celsius * 9/5 + 32; break;
                case 'k': result = celsius + 273.15; break;
            }
            
            toInput.value = result.toFixed(2).replace(/\.?0+$/, '');
        } else {
            toInput.value = '';
        }
    } else {
        const value = parseFloat(toInput.value);
        if (!isNaN(value)) {
            let celsius;
            
      
            switch (toUnit) {
                case 'c': celsius = value; break;
                case 'f': celsius = (value - 32) * 5/9; break;
                case 'k': celsius = value - 273.15; break;
            }
            
           
            let result;
            switch (fromUnit) {
                case 'c': result = celsius; break;
                case 'f': result = celsius * 9/5 + 32; break;
                case 'k': result = celsius + 273.15; break;
            }
            
            fromInput.value = result.toFixed(2).replace(/\.?0+$/, '');
        } else {
            fromInput.value = '';
        }
    }
}

function convertArea(direction) {
    const fromInput = document.getElementById('areaFrom');
    const toInput = document.getElementById('areaTo');
    const fromUnit = document.getElementById('areaFromUnit').value;
    const toUnit = document.getElementById('areaToUnit').value;
    
    if (direction === 'from') {
        const value = parseFloat(fromInput.value);
        if (!isNaN(value)) {
            const m2 = value * conversions.area[fromUnit];
            const result = m2 / conversions.area[toUnit];
            toInput.value = result.toFixed(6).replace(/\.?0+$/, '');
        } else {
            toInput.value = '';
        }
    } else {
        const value = parseFloat(toInput.value);
        if (!isNaN(value)) {
            const m2 = value * conversions.area[toUnit];
            const result = m2 / conversions.area[fromUnit];
            fromInput.value = result.toFixed(6).replace(/\.?0+$/, '');
        } else {
            fromInput.value = '';
        }
    }
}

function convertVolume(direction) {
    const fromInput = document.getElementById('volumeFrom');
    const toInput = document.getElementById('volumeTo');
    const fromUnit = document.getElementById('volumeFromUnit').value;
    const toUnit = document.getElementById('volumeToUnit').value;
    
    if (direction === 'from') {
        const value = parseFloat(fromInput.value);
        if (!isNaN(value)) {
            const liters = value * conversions.volume[fromUnit];
            const result = liters / conversions.volume[toUnit];
            toInput.value = result.toFixed(6).replace(/\.?0+$/, '');
        } else {
            toInput.value = '';
        }
    } else {
        const value = parseFloat(toInput.value);
        if (!isNaN(value)) {
            const liters = value * conversions.volume[toUnit];
            const result = liters / conversions.volume[fromUnit];
            fromInput.value = result.toFixed(6).replace(/\.?0+$/, '');
        } else {
            fromInput.value = '';
        }
    }
}

function swapUnits(category) {
    const fromUnit = document.getElementById(category + 'FromUnit');
    const toUnit = document.getElementById(category + 'ToUnit');
    const fromInput = document.getElementById(category + 'From');
    const toInput = document.getElementById(category + 'To');
    
    
    const tempUnit = fromUnit.value;
    fromUnit.value = toUnit.value;
    toUnit.value = tempUnit;
    
    
    const tempValue = fromInput.value;
    fromInput.value = toInput.value;
    toInput.value = tempValue;
    
    
    switch(category) {
        case 'length': convertLength('from'); break;
        case 'weight': convertWeight('from'); break;
        case 'temperature': convertTemperature('from'); break;
        case 'area': convertArea('from'); break;
        case 'volume': convertVolume('from'); break;
    }
}