'use strict';

/**
 * Plot result from the beam analysis calculation into a graph
 */
class AnalysisPlotter {
    constructor(container) {
        this.container = container;
    }

    /**
     * Plot equation.
     *
     * @param {Object{beam : Beam, load : float, equation: Function}}  The equation data
     */
    plot(data) {
        const equation = data.equation;
        const beam = data.beam;

        const condition = document.getElementById('condition').value;
        let totalLength = beam.primarySpan;

        if (condition === 'two-span-unequal') {
            totalLength = beam.primarySpan + beam.secondarySpan;
        }

        const points = [];
        for (let x = 0; x <= totalLength; x += 0.05) {
            const point = equation(x);
            points.push([
                point.x,
                point.y
            ]);
        }

        let title = '';
        
        if (this.container.id === 'deflection-plot') {
            title = 'Deflection Diagram';
        }
        
        if (this.container.id === 'bending-moment-plot') {
            title = 'Bending Moment Diagram';
        }

        if (this.container.id === 'shear-force-plot') {
            title = 'Shear Force Diagram';
        }

        Highcharts.chart(this.container, {

            chart: {
                type: 'spline'
            },

            title: {
                text: title
            },

            xAxis: {
                title: {
                    text: 'Span (m)'
                }
            },

            yAxis: {
                title: {
                    text: 'Value'
                }
            },

            tooltip: {
                shared: true,
                valueDecimals: 4
            },

            series: [{
                name: title,
                data: points
            }],

            credits: {
                enabled: false
            }
        });

        console.log('Plotting data : ', data);
    }
}