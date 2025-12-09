// observers/todoSubject.js

class TodoSubject {
  constructor() {
    this.observers = [];
  }

  attach(observer) {
    this.observers.push(observer);
  }

  detach(observer) {
    this.observers = this.observers.filter((obs) => obs !== observer);
  }

  async notify(eventType, data) {
    for (const observer of this.observers) {
      if (typeof observer.update === 'function') {
        await observer.update(eventType, data);
      }
    }
  }
}

// Singleton instance for whole app
const todoSubject = new TodoSubject();

module.exports = { todoSubject };
