---
title: "Anatomy of a memory attack"
date: "2026-08-05"
summary: "A technical introduction to buffer overflow, from memory layout to exploitation."
author: "Lilith Díaz"
---

In 1988, when the Internet was just a bunch of university servers, the first worm appeared. Robert Morris, its creator, didn't build it to steal data or cause damage, but to see if it could be done [\[1\]](https://www.latimes.com/archives/la-xpm-1990-01-19-mn-238-story.html), a thought you may be very used to, as it sits at the heart of every hacker.

Between the vulnerabilities he exploited to make it happen lies one which is the topic of this post.

## A quick tour of memory
When a program runs, the operating system assigns it a virtual memory space, which is a structure organized into regions, each with a distinct purpose.

In the image we can see these segments.
- At the lowest part is the text segment. Here the program's executable code is stored, meaning the instructions the processor will read and execute. This segment is read-only in order to prevent the program from accidentally modifying itself.
- Right above it are the initialized data, which contain the global or static variables that the programmer gave a value to from the code.
- Above these sit the uninitialized data, known as the BSS segment (Block Started by Symbol), where the global variables that were declared but not assigned an initial value live.
- Further up we find the heap, which grows toward higher addresses. This is the dynamic memory zone, where the programmer can explicitly reserve space at runtime using instructions like malloc in C or new in C++. Between the heap and the stack there is a free zone that both share, and if they ever meet, what is known as a memory overflow occurs.
- Above the heap is the Stack. A stack is a contiguous block of memory where the program stores each function's local variables and the trace of the calls it makes. Note that this grows toward lower addresses each time a new function is called.
- Finally, at the top are the command-line arguments and environment variables, which is the information the system passes to the program before it starts running, such as the parameters typed when executing a command in the terminal.

## The crack in the foundation
A buffer is simply a contiguous block of computer
memory that holds multiple instances of the same data type. [\[2\]](https://inst.eecs.berkeley.edu/~cs161/archive/fa08/papers/stack_smashing.pdf).
com/archives/la-xpm-1990-01-19-mn-238-story.html)
Each stack frame can declare its own buffer, and it's 
important to note that the buffer fills from bottom to top, meaning from lower addresses toward higher ones. When a function like `strcpy()` or `gets()` writes into that buffer without the input size having been checked beforehand, it writes byte by byte without stopping. The first 64 bytes fill the buffer legitimately; however, byte 65 starts to overwrite what comes after it. At some point the Base Pointer gets overwritten. A few more bytes, and it reaches the return address. Whatever the attacker writes there is what the Instruction Pointer will load when the function ends.

## Smashing the stack
Every time a program calls a function, the stack doesn't just grow: it creates an organized structure called a stack frame. Recall that the stack is like a stack of trays: each function adds its own on top when it starts, and removes it when it finishes. A stack frame contains everything that function needs to execute: its local variables, the arguments it received, the previous frame's base pointer value so it can be restored, and one piece of critical information that is what interests us most right now: the return address, which is the memory address the program must return to when the function finishes.

To manage all of this, the processor uses three registers we need to know:
- The Stack Pointer, which always points to the current top of the stack.
- The Base Pointer, which points to the base of the current frame and serves as a fixed reference for accessing the function's local variables.
- And the most important one: the `Instruction Pointer`. This register isn't located on the stack but in the CPU, and it contains the address of the next instruction the processor will execute.

When a function is called, the return address is saved on the stack. When the function finishes, that value is loaded into the `Instruction Pointer`, and the processor jumps to that address to continue executing the program. The Instruction Pointer decides what the program runs — if an attacker can control it, they control the program.

Each stack frame can declare its own buffer, and it's important to note that the buffer fills from bottom to top, meaning from lower addresses toward higher ones. When a function like `strcpy()` or `gets()` writes into that buffer without the input size having been checked beforehand, it writes byte by byte without stopping. The first 64 bytes fill the buffer legitimately; however, byte 65 starts to overwrite what comes after it. At some point the Base Pointer gets overwritten. A few more bytes, and it reaches the return address. Whatever the attacker writes there is what the Instruction Pointer will load when the function ends.

## Anatomy of an insecure binary
This is our vulnerable program. We have three functions: `main`, `funcion_vulnerable`, and `funcion_secreta`.`funcion_secreta` is never called by the program, since there is no reference to it anywhere in the code. The only way to execute it would be by manipulating the program's flow. `funcion_vulnerable` does something very dangerous: it uses `gets()` to read user input and store it in a 64-byte buffer. The problem with `gets()` is that it doesn't check the size of the input, as  it simply reads everything it receives from the user with no limit.

For this demo, the program was compiled with special flags that disable modern protections:
- `-m32` allows compiling in 32 bits, which makes memory addresses easier to understand.
- `-fno-stack-protector` disables the stack canary, which helps detect when the stack has been modified — we'll talk about this mitigation later.
- `-no-pie allows` memory addresses to be fixed, not randomized; we'll also see why this matters later.
- `-z execstack` allows code execution on the stack, which is useful in case we wanted to inject code.

Let's run the program normally. We enter a short name and it works fine. However, if we enter an absurdly long name we get a Segmentation Fault. This means the program tried to access a memory address it doesn't recognize. We filled the 64-byte buffer and overwrote memory that didn't belong to us. We've already caused a buffer overflow, but now let's see how to exploit it.

To understand exactly what's happening in memory, we're going to use GDB, a debugger that lets us pause the program, inspect registers, view the stack, and disassemble it. We'll also use GEF, which adds a clearer visual interface and extra commands useful for binary analysis.

The first thing we do in GDB is see what functions the binary has: here we can recognize our funcion_secreta, which the program never calls. But more importantly: we can see its exact address in memory. That address is our target.

Let's disassemble funcion_vulnerable to see exactly what the processor does: there are two key lines. First:

lea eax, [ebp-0x48]

This indicates that the start of the buffer is 0x48 bytes before EBP. Note that we're working in hexadecimal, so with Python's help we can convert the number to decimal, getting 72 bytes. There are 72 bytes from the start of the buffer to the Base Pointer.

Why are there 72 bytes if we know our function's buffer was 64? Because the compiler adds 8 bytes of padding to align the stack to multiples of 16 bytes, a requirement in processor architecture. But we also have to consider that in 32-bit programs, the Base Pointer uses 4 bytes to be stored on the stack, so to reach the Instruction Pointer we have to add 4 bytes to the 72 we had, getting 76 bytes.

To confirm exactly where EIP falls, we send the program distinct letters in groups of 4. Why groups of 4? Because in a 32-bit program each memory address occupies exactly 4 bytes. Recall that letters are represented in ASCII format by the processor, so each of these letters has these representations. So, the A's will take up the 64 bytes of our buffer, the B's and C's will take up the padding the compiler adds, the D's will take up the Base Pointer's space, and the D's should land in the memory that corresponds to the Instruction Pointer, confirming our hypothesis that 76 is what we need to reach it.

With this, we get the result we were looking for, since GDB shows that it can't access address 0x45454545. And in fact, we can see how our E's were loaded right into the Instruction Pointer.

Now, let's quickly recall that we wanted to be able to execute funcion_secreta. So let's note down the memory address where that function was loaded, and with the payload on screen, let's execute it. The 76 bytes of A's fill the buffer, the padding, and the Base Pointer. Then we write the address of funcion_secreta. Note that the address goes in reverse; this is because the x86 architecture uses little endian, meaning it stores bytes from least significant to most significant.

We can see on screen that we managed to execute funcion_secreta and obtain the programmer's deepest secret. We took control of the program's flow simply by overflowing a buffer. It would also be possible to inject our own code into the buffer and execute any command on the system running the program. Imagine this program isn't running on our local machine, but on a company's server: an attacker could take total control of the system by exploiting this vulnerability.

## The same problem wears a different face

The stack overflow we saw is the clearest example: the buffer and the return address sit right next to each other. But the same fundamental problem can occur on the heap, where the most sophisticated vulnerabilities of recent years live.

The difference in context matters. The stack organizes itself, predictably. The heap is dynamic: the programmer requests memory with malloc() and frees it with free(), and that flexibility opens up a different attack surface.

The one who manages the heap is the allocator. When the program calls malloc(), the allocator looks for a free block and hands it over. To do this job, it needs to keep track of what's occupied and what's free, and it stores that information directly on the heap, right before each block. That complete unit — header plus data — is called a chunk.

When a chunk is free, its header also contains two pointers: one to the previous free chunk, called the Backward Pointer, and one to the next, called the Forward Pointer, forming a doubly linked list that the allocator traverses to find available memory. That's why, when a buffer on the heap overflows, the target isn't the return address — the target is the metadata that controls how memory works.

To visualize this, let's look at a technique called the unlink exploit. In the image, chunk 1 is the vulnerable chunk, since it's the one containing the buffer the program writes to; right above it is chunk 3, which is free and active in the allocator's linked list. The overflow occurs when the attacker sends more data than fits in chunk 1's buffer, which ends up overwriting chunk 3's header. If the attacker carefully crafts their input, they can write whatever values they want into chunk 3's pointers; usually the Forward Pointer is set to the address where the attacker wants to write, which is typically the return address on the stack, while the Backward Pointer will contain the address of the malicious code they injected inside chunk 1's buffer.

When chunk 1 needs to be removed from the list, a macro called unlink is executed. What it does is simple: it connects the neighbor in front with the one behind, skipping over the block being removed. The old version of unlink didn't verify anything. It simply trusted that both of the block's pointers were legitimate. So when unlink performs its second write, it takes the value of the Backward Pointer, which is the address of the shellcode, and writes it to the address given by the Forward Pointer, which is the return address. The return address now points to the shellcode.

The most important thing to understand is that the attacker never wrote directly to the stack. They corrupted the heap's metadata, and it was the allocator itself that, unknowingly, did the dirty work.

It's also important to note that exploiting heap overflows is considerably more complex than stack overflows, since it depends on the state of the heap at the moment of the overflow, on the specific allocator the system uses, on which objects are adjacent to the vulnerable buffer, and on the system's mitigations.

## Raising the cost

The industry didn't sit still. Over the years, layers of defense were introduced designed to make these attacks harder or impossible. Some of these mitigations are:
- Canaries. Applied to the stack, these are random values that the compiler places between the buffer and the return 
address at compile time. Before loading the return address into the Instruction Pointer, the program checks that the canary hasn't been modified; if it detects tampering, it recognizes that an overflow occurred and terminates the program before the attacker can redirect execution. In the case of the heap, the allocator places random values in the chunk headers. Before operating on a chunk, it checks that value hasn't been modified. Likewise, if an overflow overwrote the header, the corruption is detected before the allocator uses the corrupted pointers.
- ASLR, or Address Space Layout Randomization, makes the addresses of the stack, heap, and libraries random on each execution. This means the attacker can't predict where their injected code will end up, or where the objects they want to corrupt are located.
- NX, or DEP in Windows terminology, marks the stack and heap as non-executable. Because of this, even if the attacker injects shellcode into the buffer of either structure, the processor won't execute it. This mitigation eliminated the classic stack shellcode technique, and forced the offensive community to develop alternatives like Return-Oriented Programming, where instead of injecting new code, the attacker chains together fragments of legitimate code that already exist in the binary.
- And finally, Safe Unlinking, which applies only to the heap and is the direct response to the attack we saw. Modern allocator versions check that a chunk's forward and backward pointers are consistent before executing the unlink. If the next chunk's Forward Pointer doesn't point back to the current chunk, the allocator detects corruption and aborts.

All of these mitigations have something in common: they assume the insecure code already exists and work around it, but the best response is one that attacks the problem at its root. Rust was born precisely as a consequence of this class of vulnerabilities: it guarantees at the type level that you cannot write beyond a buffer's limits. It's not a convention or a best practice — the compiler rejects the program if it can't prove the access is safe. That's what memory safety as a property of the language means, rather than as a discipline of the programmer. (And if you didn't know him, meet Ferris, Rust's mascot.)

However, the problem didn't disappear. Every year CVEs that are buffer overflows keep showing up: in embedded systems, in kernel drivers, in legacy code, or in network protocol implementations. The mitigations raised the cost of exploitation, but wherever careless C code exists, the problem persists. The mitigations didn't eliminate the problem. They only made it more costly, in time and in resources.

## The attack surface
