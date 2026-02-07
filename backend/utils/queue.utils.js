class Queue {
    constructor() {
        this.items = {};
        this.front = 0;
        this.rear = 0;
    }

    push(value) {
        this.items[this.rear++] = value;
    }

    pop() {
        if (this.front === this.rear) return null;
        const value = this.items[this.front];
        delete this.items[this.front++];
        return value;
    }

    top() {
        return this.front === this.rear ? null : this.items[this.front];
    }

    size() {
        return this.rear - this.front;
    }
}
export default Queue;