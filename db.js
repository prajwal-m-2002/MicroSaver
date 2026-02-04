/**
 * MicroSaver - IndexedDB Database Handler
 * Manages offline data persistence for experiment history
 */

class MicroSaverDB {
    constructor() {
        this.dbName = 'MicroSaverDB';
        this.version = 1;
        this.db = null;
    }

    /**
     * Initialize the database
     * Creates the experiments table if it doesn't exist
     */
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => {
                console.error('Database failed to open:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('Database initialized successfully');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Create experiments object store if it doesn't exist
                if (!db.objectStoreNames.contains('experiments')) {
                    const objectStore = db.createObjectStore('experiments', {
                        keyPath: 'id',
                        autoIncrement: true
                    });

                    // Create indexes for better querying
                    objectStore.createIndex('date', 'date', { unique: false });
                    objectStore.createIndex('title', 'title', { unique: false });
                    
                    console.log('Experiments object store created');
                }
            };
        });
    }

    /**
     * Add a new experiment to the database
     * @param {Object} experiment - Experiment data
     * @returns {Promise<number>} - ID of the inserted experiment
     */
    async addExperiment(experiment) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['experiments'], 'readwrite');
            const objectStore = transaction.objectStore('experiments');
            const request = objectStore.add(experiment);

            request.onsuccess = () => {
                console.log('Experiment added successfully:', request.result);
                resolve(request.result);
            };

            request.onerror = () => {
                console.error('Failed to add experiment:', request.error);
                reject(request.error);
            };
        });
    }

    /**
     * Get all experiments from the database
     * Sorted by date (latest first)
     * @returns {Promise<Array>} - Array of experiments
     */
    async getAllExperiments() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['experiments'], 'readonly');
            const objectStore = transaction.objectStore('experiments');
            const request = objectStore.getAll();

            request.onsuccess = () => {
                // Sort by date descending (latest first)
                const experiments = request.result.sort((a, b) => {
                    return new Date(b.date) - new Date(a.date);
                });
                console.log('Experiments retrieved:', experiments.length);
                resolve(experiments);
            };

            request.onerror = () => {
                console.error('Failed to get experiments:', request.error);
                reject(request.error);
            };
        });
    }

    /**
     * Delete an experiment by ID
     * @param {number} id - Experiment ID
     * @returns {Promise<void>}
     */
    async deleteExperiment(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['experiments'], 'readwrite');
            const objectStore = transaction.objectStore('experiments');
            const request = objectStore.delete(id);

            request.onsuccess = () => {
                console.log('Experiment deleted successfully');
                resolve();
            };

            request.onerror = () => {
                console.error('Failed to delete experiment:', request.error);
                reject(request.error);
            };
        });
    }

    /**
     * Clear all experiments from the database
     * @returns {Promise<void>}
     */
    async clearAllExperiments() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['experiments'], 'readwrite');
            const objectStore = transaction.objectStore('experiments');
            const request = objectStore.clear();

            request.onsuccess = () => {
                console.log('All experiments cleared');
                resolve();
            };

            request.onerror = () => {
                console.error('Failed to clear experiments:', request.error);
                reject(request.error);
            };
        });
    }
}

// Create a global database instance
const microSaverDB = new MicroSaverDB();
