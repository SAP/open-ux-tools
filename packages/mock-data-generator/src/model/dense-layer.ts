/** One dense layer of a head: a row of weights per output, stored row after row, and a bias per output. */
export interface DenseLayer {
    readonly weights: Float64Array;
    readonly bias: Float64Array;
}

/** The layers of a head as flat numbers; scoring every field on the nested JSON arrays takes longer than embedding it. */
export interface HeadLayers {
    readonly hidden: DenseLayer | undefined;
    readonly output: DenseLayer;
}

/**
 * Store a layer's weights and biases as flat numbers.
 *
 * @param weights one row of weights per output
 * @param bias one bias per output
 * @returns the layer
 */
export function denseLayer(weights: ReadonlyArray<ReadonlyArray<number>>, bias: ReadonlyArray<number>): DenseLayer {
    return { weights: Float64Array.from(weights.flat()), bias: Float64Array.from(bias) };
}

/**
 * The outputs of a layer: each bias plus the weighted inputs, added in input order.
 *
 * @param layer the layer
 * @param layer.weights the weights of the outputs, one row after the other
 * @param layer.bias one bias per output
 * @param input one value per weight of a row
 * @returns one value per bias
 */
function applyLayer({ weights, bias }: DenseLayer, input: Float64Array): Float64Array {
    return bias.map((start, unit) => {
        const row = unit * input.length;
        let sum = start;
        for (let index = 0; index < input.length; index += 1) {
            sum += input[index] * weights[row + index];
        }
        return sum;
    });
}

/**
 * The scores of a vector under a head: its optional ReLU hidden layer, then its output layer.
 *
 * @param layers the head's layers
 * @param vector embedding of the field
 * @returns one score per label
 */
export function headScores(layers: HeadLayers, vector: Float64Array): Float64Array {
    // ReLU; a NaN sum gives 0.
    const activations = layers.hidden
        ? applyLayer(layers.hidden, vector).map((sum) => (Number.isNaN(sum) ? 0 : Math.max(sum, 0)))
        : vector;
    return applyLayer(layers.output, activations);
}

/**
 * The probabilities of a set of scores (softmax).
 *
 * @param scores one score per label
 * @returns one probability per label, adding up to 1
 */
export function probabilities(scores: ReadonlyArray<number>): ReadonlyArray<number> {
    const maximum = Math.max(...scores);
    const exponentials = scores.map((score) => Math.exp(score - maximum));
    const total = exponentials.reduce((sum, value) => sum + value, 0);
    return exponentials.map((value) => value / total);
}
