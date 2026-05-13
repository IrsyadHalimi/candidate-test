'use strict';

/** ============================ Beam Analysis Data Type ============================ */

/**
 * Beam material specification.
 *
 * @param {String} name         Material name
 * @param {Object} properties   Material properties {EI : 0, GA : 0, ....}
 */
class Material {
    constructor(name, properties) {
        this.name = name;
        this.properties = properties;
    }
}

/**
 *
 * @param {Number} primarySpan          Beam primary span length
 * @param {Number} secondarySpan        Beam secondary span length
 * @param {Material} material           Beam material object
 */
class Beam {
    constructor(primarySpan, secondarySpan, material) {
        this.primarySpan = primarySpan;
        this.secondarySpan = secondarySpan;
        this.material = material;
    }
}

/** ============================ Beam Analysis Class ============================ */

class BeamAnalysis {
    constructor() {
        this.options = {
            condition: 'simply-supported'
        };

        this.analyzer = {
            'simply-supported': new BeamAnalysis.analyzer.simplySupported(),
            'two-span-unequal': new BeamAnalysis.analyzer.twoSpanUnequal()
        };
    }
    /**
     *
     * @param {Beam} beam
     * @param {Number} load
     */
    getDeflection(beam, load, condition) {
        var analyzer = this.analyzer[condition];

        if (analyzer) {
            return {
                beam: beam,
                load: load,
                equation: analyzer.getDeflectionEquation(beam, load)
            };
        } else {
            throw new Error('Invalid condition');
        }
    }
    getBendingMoment(beam, load, condition) {
        var analyzer = this.analyzer[condition];

        if (analyzer) {
            return {
                beam: beam,
                load: load,
                equation: analyzer.getBendingMomentEquation(beam, load)
            };
        } else {
            throw new Error('Invalid condition');
        }
    }
    getShearForce(beam, load, condition) {
        var analyzer = this.analyzer[condition];

        if (analyzer) {
            return {
                beam: beam,
                load: load,
                equation: analyzer.getShearForceEquation(beam, load)
            };
        } else {
            throw new Error('Invalid condition');
        }
    }
}




/** ============================ Beam Analysis Analyzer ============================ */

/**
 * Available analyzers for different conditions
 */
BeamAnalysis.analyzer = {};

/**
 * Calculate deflection, bending stress and shear stress for a simply supported beam
 *
 * @param {Beam}   beam   The beam object
 * @param {Number}  load    The applied load
 */
BeamAnalysis.analyzer.simplySupported = class {
    constructor(beam, load) {
        this.beam = beam;
        this.load = load;
    }
    getDeflectionEquation(beam, load) {
        const w = load;
        const L = beam.primarySpan;
        const EI = beam.material.properties.EI;
        const j2 = 2;

        return function (x) {
            x = Math.max(0, Math.min(x, L));
            const y = -((w * x) / (24 * EI)) * (Math.pow(L, 3) - (2 * L * Math.pow(x, 2)) + Math.pow(x, 3)) * j2 * 1000;
                
            return {
                x: x,
                y: y
            };
        };
    }
    getBendingMomentEquation(beam, load) {
        const w = load;
        const L = beam.primarySpan;

        return function (x) {
            x = Math.max(0, Math.min(x, L));
            const y = -((w * x / 2) * (L - x));

            return {
                x: x,
                y: y
            };
        };
    }
    getShearForceEquation(beam, load) {
        const w = load;
        const L = beam.primarySpan;

        return function (x) {
            x = Math.max(0, Math.min(x, L));
            const y = w * ((L / 2) - x);

            return {
                x: x,
                y: y
            };
        };
    }
};


/**
 * Calculate deflection, bending stress and shear stress for a beam with two spans of equal condition
 *
 * @param {Beam}   beam   The beam object
 * @param {Number}  load    The applied load
 */
BeamAnalysis.analyzer.twoSpanUnequal = class {
    constructor(beam, load) {
        this.beam = beam;
        this.load = load;
    }
    getDeflectionEquation(beam, load) {
        const w = load;
        const L1 = beam.primarySpan;
        const L2 = beam.secondarySpan;
        const EI = beam.material.properties.EI;
        const totalLength = L1 + L2;

        return function (x) {
            x = Math.max(0, Math.min(x, totalLength));
            let y = 0;

            // Left span
            if (x <= L1) {
                y = -((w * x) / (24 * EI)) * (Math.pow(L1, 3) - (2 * L1 * Math.pow(x, 2))+ Math.pow(x, 3)) * 1000;
            } else { // Right span
                const xr = x - L1;
                y = -((w * xr) / (24 * EI)) * (Math.pow(L2, 3) - (2 * L2 * Math.pow(xr, 2)) + Math.pow(xr, 3)) * 1000;
            }

            return {
                x: x,
                y: y
            };
        };
    }
    getBendingMomentEquation(beam, load) {
        const w = load;
        const L1 = beam.primarySpan;
        const L2 = beam.secondarySpan;
        const totalLength = L1 + L2;
        const supportMoment = -(w * Math.pow(Math.min(L1, L2), 2)) / 8;

        return function (x) {
            x = Math.max(0, Math.min(x, totalLength));
            let y = 0;

            // Left Span
            if (x <= L1) {
                y = ((w * x / 2) * (L1 - x)) + (supportMoment * (x / L1));
            } else { // Right Span
                const xr = x - L1;
                y = ((w * xr / 2) * (L2 - xr)) + (supportMoment * ((L2 - xr) / L2));
            }

            return {
                x: x,
                y: y
            };
        };
    }
    getShearForceEquation(beam, load) {
        const w = load;
        const L1 = beam.primarySpan;
        const L2 = beam.secondarySpan;
        const totalLength = L1 + L2;

        return function (x) {
            x = Math.max(0, Math.min(x, totalLength));
            let y = 0;

            // Left Span
            if (x <= L1) {
                y = w * ((L1 / 2) - x);
            } else { // Right Span
                const xr = x - L1;
                y = w * ((L2 / 2) - xr);
            }

            return {
                x: x,
                y: y
            };
        };
    }
};
