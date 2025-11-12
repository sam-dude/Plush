import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

interface WaveformVisualizerProps {
    data: number[];
    width: number;
    height?: number;
    color?: string;
    strokeWidth?: number;
}

const WaveformVisualizer = memo(({
    data,
    width,
    height = 150,
    color = '#C8A2C8',
    strokeWidth = 3
}: WaveformVisualizerProps) => {
    const path = useMemo(() => {
        const p = Skia.Path.Make();
        const step = width / (data.length - 1);
        const midY = height / 2;

        // Start from the first point
        p.moveTo(0, midY + (data[0] - 0.5) * height * 0.7);

        // Create smooth curve using cubic bezier
        for (let i = 1; i < data.length; i++) {
            const prevX = (i - 1) * step;
            const prevY = midY + (data[i - 1] - 0.5) * height * 0.7;
            const currX = i * step;
            const currY = midY + (data[i] - 0.5) * height * 0.7;

            // Control points for smooth curve
            const cp1x = prevX + step * 0.5;
            const cp1y = prevY;
            const cp2x = currX - step * 0.5;
            const cp2y = currY;

            p.cubicTo(cp1x, cp1y, cp2x, cp2y, currX, currY);
        }

        return p;
    }, [data, width, height]);

    return (
        <View style={styles.container}>
            <Canvas style={{ width, height }}>
                <Path
                    path={path}
                    color={color}
                    style="stroke"
                    strokeWidth={strokeWidth}
                    strokeCap="round"
                    strokeJoin="round"
                />
            </Canvas>
        </View>
    );
});

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
    },
});

WaveformVisualizer.displayName = 'WaveformVisualizer';

export default WaveformVisualizer;