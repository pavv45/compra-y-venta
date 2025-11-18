/**
 * Transaction Manager
 * Maneja operaciones transaccionales en el frontend
 */

class TransactionManager {
    constructor() {
        this.inProgress = false;
        this.currentTransaction = null;
    }

    /**
     * Iniciar una transacción
     */
    begin(transactionName) {
        if (this.inProgress) {
            throw new Error('Ya hay una transacción en progreso');
        }

        this.inProgress = true;
        this.currentTransaction = {
            name: transactionName,
            startTime: Date.now(),
            steps: [],
            data: {}
        };

        console.log(`🔄 TRANSACCIÓN INICIADA: ${transactionName}`);
        return this;
    }

    /**
     * Agregar un paso a la transacción
     */
// En la función addStep, agrega:
    addStep(stepName, data) {
       if (!this.inProgress) {
            throw new Error('No hay transacción activa');
    }

       this.currentTransaction.steps.push({
           name: stepName,
           timestamp: Date.now(),
           data: data
       });

       console.log(`  ✓ Paso: ${stepName}`);

    // Actualizar UI (opcional)
    const stepElement = document.getElementById('transactionStep');
    if (stepElement) {
        stepElement.textContent = stepName;
    }

    return this;
}
    /**
     * Validar datos antes de enviar
     */
    validate(validationFn) {
        if (!this.inProgress) {
            throw new Error('No hay transacción activa');
        }

        const isValid = validationFn(this.currentTransaction);

        if (!isValid) {
            this.rollback('Validación fallida');
            return false;
        }

        console.log('  ✓ Validación exitosa');
        return true;
    }

    /**
     * Commit: Enviar la transacción
     */
    async commit(url, data) {
        if (!this.inProgress) {
            throw new Error('No hay transacción activa');
        }

        console.log('  📤 Enviando transacción...');

        try {
            const response = await fetch(url, {
                method: 'POST',
                body: data
            });

            const result = await response.json();

            if (result.success) {
                const duration = Date.now() - this.currentTransaction.startTime;
                console.log(`✅ TRANSACCIÓN COMPLETADA en ${duration}ms`);
                this.inProgress = false;
                this.currentTransaction = null;
                return result;
            } else {
                this.rollback(result.message || 'Error desconocido');
                throw new Error(result.message);
            }

        } catch (error) {
            this.rollback(error.message);
            throw error;
        }
    }

    /**
     * Rollback: Cancelar la transacción
     */
    rollback(reason) {
        if (this.currentTransaction) {
            const duration = Date.now() - this.currentTransaction.startTime;
            console.log(`❌ TRANSACCIÓN CANCELADA: ${reason} (${duration}ms)`);
            console.log('Pasos ejecutados:', this.currentTransaction.steps);
        }

        this.inProgress = false;
        this.currentTransaction = null;
    }

    /**
     * Obtener estado de la transacción
     */
    getStatus() {
        return {
            inProgress: this.inProgress,
            transaction: this.currentTransaction
        };
    }
}

// Instancia global
const transactionManager = new TransactionManager();