import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ClassFolder {
    id: string;
    name: string;
    icon: string;
    recordingsCount: number;
    color: string;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F5',
    },
    scrollContent: {
        paddingBottom: 120,
    },
    headerSection: {
        backgroundColor: '#FAF7F5',
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 8,
    },
    title: {
        fontSize: 30,
        fontWeight: 'bold',
        letterSpacing: 0.5,
        color: '#4A4A4A',
        marginBottom: 16,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 999,
        height: 56,
        paddingHorizontal: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 16,
        color: '#4A4A4A',
    },
    classList: {
        paddingHorizontal: 24,
        paddingTop: 16,
        gap: 16,
    },
    classCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        padding: 16,
        minHeight: 80,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    classCardBlue: {
        backgroundColor: 'rgba(174, 198, 207, 0.5)',
    },
    classCardPeach: {
        backgroundColor: 'rgba(255, 218, 185, 0.5)',
    },
    classCardMint: {
        backgroundColor: 'rgba(190, 229, 176, 0.5)',
    },
    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        flex: 1,
    },
    iconContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.7)',
        borderRadius: 8,
        width: 56,
        height: 56,
        alignItems: 'center',
        justifyContent: 'center',
    },
    textContainer: {
        flex: 1,
    },
    className: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#4A4A4A',
        marginBottom: 4,
    },
    recordingCount: {
        fontSize: 14,
        color: '#888888',
    },
    emptyStateContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 64,
        paddingHorizontal: 24,
        marginTop: 32,
        borderRadius: 12,
        backgroundColor: 'rgba(0, 0, 0, 0.05)',
    },
    emptyStateTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#4A4A4A',
        marginTop: 16,
    },
    emptyStateText: {
        color: '#888888',
        marginTop: 8,
        flexDirection: 'row',
    },
    plusBadge: {
        backgroundColor: '#C8A2C8',
        borderRadius: 999,
        width: 20,
        height: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 4,
    },
    plusText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 12,
    },
    fab: {
        position: 'absolute',
        bottom: 128,
        right: 24,
        width: 64,
        height: 64,
        backgroundColor: '#C8A2C8',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
});

export default function FoldersScreen() {
    const [searchQuery, setSearchQuery] = useState('');

    const classes: ClassFolder[] = [
        {
            id: '1',
            name: 'History 101',
            icon: 'book-open-variant',
            recordingsCount: 15,
            color: 'blue',
        },
        {
            id: '2',
            name: 'Advanced Calculus',
            icon: 'calculator',
            recordingsCount: 8,
            color: 'peach',
        },
        {
            id: '3',
            name: 'CHEM 230 Lab',
            icon: 'flask',
            recordingsCount: 5,
            color: 'mint',
        },
    ];

    const getCardStyle = (color: string) => {
        switch (color) {
            case 'blue':
                return styles.classCardBlue;
            case 'peach':
                return styles.classCardPeach;
            case 'mint':
                return styles.classCardMint;
            default:
                return styles.classCardBlue;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Header */}
                <View style={styles.headerSection}>
                    <Text style={styles.title}>My Classes</Text>

                    {/* Search Bar */}
                    <View style={styles.searchContainer}>
                        <MaterialCommunityIcons name="magnify" size={24} color="#888888" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search for a class..."
                            placeholderTextColor="#888888"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                </View>

                {/* Class List */}
                <View style={styles.classList}>
                    {classes.map((classItem, index) => (
                        <Animated.View
                            key={classItem.id}
                            entering={FadeInDown.duration(600).delay(index * 100)}
                        >
                            <TouchableOpacity
                                style={[styles.classCard, getCardStyle(classItem.color)]}
                                activeOpacity={0.7}
                            >
                                <View style={styles.cardContent}>
                                    <View style={styles.iconContainer}>
                                        <MaterialCommunityIcons
                                            name={classItem.icon as any}
                                            size={32}
                                            color="#4A4A4A"
                                        />
                                    </View>
                                    <View style={styles.textContainer}>
                                        <Text style={styles.className}>
                                            {classItem.name}
                                        </Text>
                                        <Text style={styles.recordingCount}>
                                            {classItem.recordingsCount} Recordings
                                        </Text>
                                    </View>
                                </View>
                                <MaterialCommunityIcons
                                    name="chevron-right"
                                    size={24}
                                    color="#888888"
                                />
                            </TouchableOpacity>
                        </Animated.View>
                    ))}

                    {/* Empty State */}
                    <View style={styles.emptyStateContainer}>
                        <MaterialCommunityIcons
                            name="folder-plus"
                            size={64}
                            color="#888888"
                            style={{ opacity: 0.5 }}
                        />
                        <Text style={styles.emptyStateTitle}>
                            No more classes yet
                        </Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
                            <Text style={styles.recordingCount}>Tap the </Text>
                            <View style={styles.plusBadge}>
                                <Text style={styles.plusText}>+</Text>
                            </View>
                            <Text style={styles.recordingCount}> button to add your first one!</Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Floating Action Button */}
            <TouchableOpacity style={styles.fab} activeOpacity={0.8}>
                <MaterialCommunityIcons name="plus" size={32} color="white" />
            </TouchableOpacity>
        </SafeAreaView>
    );
}