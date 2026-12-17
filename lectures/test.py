class MaxHeap:
    def __init__(self, max_size: int):
        self.maxSize = max_size
        self.arr = [0] * max_size
        self.heapSize = 0

    def parent(self, i: int) -> int:
        return (i - 1) // 2

    def lChild(self, i: int) -> int:
        return 2 * i + 1

    def rChild(self, i: int) -> int:
        return 2 * i + 2

    def insertKey(self, x) -> None:
        if self.heapSize == self.maxSize:
            print("Overflow: Could not insertKey")
            return
        self.heapSize += 1
        i = self.heapSize - 1
        self.arr[i] = x
        # ავდივართ ზემოთ, სანამ heap-ის თვისება არ აღდგება
        while i != 0 and self.arr[self.parent(i)] < self.arr[i]:
            self.arr[i], self.arr[self.parent(i)] = self.arr[self.parent(i)], self.arr[i]
            i = self.parent(i)    
            
    def maxHeapify(self, i: int) -> None:
        l, r = self.lChild(i), self.rChild(i)
        largest = i
        if l < self.heapSize and self.arr[l] > self.arr[largest]:
            largest = l
        if r < self.heapSize and self.arr[r] > self.arr[largest]:
            largest = r
        if largest != i:
            self.arr[i], self.arr[largest] = self.arr[largest], self.arr[i]
            self.maxHeapify(largest)
    
    def removeMax(self):
        if self.heapSize <= 0:
            return None
        if self.heapSize == 1:
            self.heapSize -= 1
            return self.arr[0]
        root = self.arr[0]
        self.arr[0] = self.arr[self.heapSize - 1]   
        self.heapSize -= 1
        self.maxHeapify(0)                          
        return root

    def increaseKey(self, i: int, newVal) -> None:
        if newVal < self.arr[i]:
            raise ValueError("newVal არ შეიძლება იყოს მიმდინარე მნიშვნელობაზე ნაკლები")
        self.arr[i] = newVal
        while i != 0 and self.arr[self.parent(i)] < self.arr[i]:
            self.arr[i], self.arr[self.parent(i)] = self.arr[self.parent(i)], self.arr[i]
            i = self.parent(i)

    def getMax(self):
        return self.arr[0]                # O(1) — root ყოველთვის მაქსიმუმია

    def curSize(self) -> int:
        return self.heapSize

    def deleteKey(self, i: int) -> None:
        # ვზრდით უსასრულობამდე, რომ root-ში "ავიდეს", მერე ვშლით root-ს
        self.increaseKey(i, float("inf"))
        self.removeMax()  


def heapify(arr: list, n: int, i: int) -> None:
    """i-ური კვანძის ქვეხეს heap-ის თვისებას უბრუნებს — arr[:n] ფარგლებში."""
    largest = i
    l, r = 2 * i + 1, 2 * i + 2

    if l < n and arr[l] > arr[largest]:
        largest = l
    if r < n and arr[r] > arr[largest]:
        largest = r

    if largest != i:
        arr[i], arr[largest] = arr[largest], arr[i]
        heapify(arr, n, largest)

def heap_sort(arr: list) -> None:
    n = len(arr)

    for i in range(n // 2 - 1, -1, -1):
        heapify(arr, n, i)

    for i in range(n - 1, 0, -1):
        arr[0], arr[i] = arr[i], arr[0]   
        heapify(arr, i, 0)           

class Node:
    def __init__(self, data):
        self.data = data
        self.left = None
        self.right = None


def get_successor(root: "Node") -> "Node":
    """უმცირესი მნიშვნელობის კვანძი root-ის მარჯვენა ქვეხეში."""
    curr = root.right
    while curr and curr.left:
        curr = curr.left
    return curr

def delete_node(root: "Node", key) -> "Node":
    if root is None:
        return root
    if root.data > key:
        root.left = delete_node(root.left, key)
    elif root.data < key:
        root.right = delete_node(root.right, key)
    else:
        if root.left is None:
            return root.right        
        if root.right is None:
            return root.left          
        succ = get_successor(root)
        root.data = succ.data
        root.right = delete_node(root.right, succ.data)
    return root



def insert(root: "Node", key) -> "Node":
    if root is None:
        return Node(key)
    if key < root.data:
        root.left = insert(root.left, key)
    else:
        root.right = insert(root.right, key)
    return root

def inorder(root: "Node", result: list) -> None:
    if root is not None:
        inorder(root.left, result)
        result.append(root.data)
        inorder(root.right, result)


def tree_sort(arr: list) -> list:
    root = None
    for value in arr:
        root = insert(root, value)

    result = []
    inorder(root, result)
    return result
