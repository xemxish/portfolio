Java 17+ JDK · standard library only
java Chip8.java --test
java Chip8.java
java Chip8.java keypad-demo.ch8

Desktop GUI uses Swing. Keyboard layout 1234 / QWER / ASDF / ZXCV maps to the 16 hexadecimal keys. Browser demo includes matching touch controls. Original built-in demo displays a selected hexadecimal glyph. The interpreter implements classic CHIP-8 opcodes; uses VX shifts, no I increment on bulk register transfer, wrapping sprites, and the V0 jump offset. Different historical ROM quirk profiles, SCHIP/XO-CHIP extensions and audible sound output are not implemented. The sound timer is tracked. No third-party ROMs are bundled.
