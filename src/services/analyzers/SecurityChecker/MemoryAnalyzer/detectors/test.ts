// // 内存泄漏示例集合 - 展示各种常见的内存泄漏场景

// // 1. 闭包导致的内存泄漏
// function createClosureLeak() {
//     // 大型对象
//     const largeData = new Array(1000000).fill('memory-leak-example');
    
//     return function() {
//         // 闭包引用了largeData，即使外部函数已执行完毕，largeData也不会被回收
//         console.log(`闭包引用的大型数据长度: ${largeData.length}`);
//     };
// }

// // 保存闭包函数引用，导致largeData无法释放
// const closureLeakFn = createClosureLeak();


// // 2. 未清除的定时器导致的内存泄漏
// class TimerLeakExample {
//     private data: string[];
    
//     constructor() {
//         // 大型数据
//         this.data = new Array(1000000).fill('timer-leak-data');
        
//         // 创建定时器，但没有提供清除方法
//         setInterval(() => {
//             // 定时器回调引用了this.data
//             console.log(`定时器处理数据: ${this.data.length}`);
//         }, 1000);
//     }
// }

// // 创建实例后即使不再使用，定时器仍然会保留对实例的引用
// const timerLeakInstance = new TimerLeakExample();


// // 3. 未移除的事件监听器导致的内存泄漏
// class EventListenerLeak {
//     private element: HTMLElement;
//     private largeDataset: object;
    
//     constructor() {
//         this.element = document.createElement('div');
//         this.largeDataset = {};
        
//         // 创建大型数据集
//         for (let i = 0; i < 100000; i++) {
//             this.largeDataset[`key-${i}`] = `value-${i}`;
//         }
        
//         // 添加事件监听器，但没有移除机制
//         this.element.addEventListener('click', () => {
//             // 监听器闭包引用了this.largeDataset
//             console.log('处理点击事件', this.largeDataset);
//         });
        
//         document.body.appendChild(this.element);
//     }
    
//     // 模拟组件销毁，但没有移除事件监听器
//     destroy() {
//         document.body.removeChild(this.element);
//         // 缺少：移除事件监听器的代码
//     }
// }

// // 创建实例
// const eventLeakInstance = new EventListenerLeak();
// // 调用销毁方法，但事件监听器未移除，导致实例无法被回收
// eventLeakInstance.destroy();


// // 4. 意外的DOM引用导致的内存泄漏
// class DomReferenceLeak {
//     private elements: HTMLElement[];
    
//     constructor() {
//         this.elements = [];
        
//         // 创建并添加元素到DOM
//         for (let i = 0; i < 100; i++) {
//             const div = document.createElement('div');
//             div.textContent = `Leak element ${i}`;
//             document.body.appendChild(div);
//             this.elements.push(div);
//         }
//     }
    
//     removeElements() {
//         // 从DOM中移除元素，但保留了引用
//         this.elements.forEach(el => {
//             el.parentNode?.removeChild(el);
//         });
//         // 缺少：清除数组引用 this.elements = [];
//     }
// }

// const domLeakInstance = new DomReferenceLeak();
// // 移除DOM元素但保留引用
// domLeakInstance.removeElements();


// // 5. 未关闭的连接导致的内存泄漏
// class ConnectionLeak {
//     private socket: WebSocket;
//     private buffer: string[];
    
//     constructor() {
//         this.buffer = [];
//         // 连接到WebSocket服务器
//         this.socket = new WebSocket('wss://example.com/ws');
        
//         // 存储接收到的数据
//         this.socket.onmessage = (event) => {
//             this.buffer.push(event.data);
//             // 缓冲无限增长，没有清理机制
//         };
//     }
    
//     // 缺少关闭连接的方法
//     // close() {
//     //     this.socket.close();
//     //     this.buffer = [];
//     // }
// }

// const connectionLeakInstance = new ConnectionLeak();
// // 即使不再使用，连接也未关闭，数据持续缓冲


// // 6. 大对象未释放导致的内存泄漏
// class LargeObjectLeak {
//     private static cache: {[key: string]: object} = {};
    
//     // 缓存大型对象，但没有清理机制
//     cacheLargeObject(key: string) {
//         // 创建大型对象
//         const largeObject = {};
//         for (let i = 0; i < 100000; i++) {
//             largeObject[`prop-${i}`] = `value-${i}`;
//         }
        
//         LargeObjectLeak.cache[key] = largeObject;
//     }
    
//     // 没有提供清除缓存的方法
// }

// const largeObjLeak = new LargeObjectLeak();
// // 缓存多个大型对象
// for (let i = 0; i < 10; i++) {
//     largeObjLeak.cacheLargeObject(`object-${i}`);
// }


// // 7. 全局变量导致的内存泄漏
// // 全局变量会一直存在，不会被垃圾回收
// (window as any)['globalLeakData'] = new Array(1000000).fill('global-leak');


// // 8. 控制台引用导致的内存泄漏
// // 控制台日志会保留对对象的引用
// const consoleLeakObject = {
//     data: new Array(1000000).fill('console-leak')
// };
// console.log('Console leak object:', consoleLeakObject);
    