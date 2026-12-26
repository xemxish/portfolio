import java.util.*;
import java.nio.file.*;
import java.awt.*;
import java.awt.event.*;
import javax.swing.*;

/** Classic educational CHIP-8 interpreter, with an original hexadecimal keypad demo. */
public class Chip8 {
    final int[] mem=new int[4096],v=new int[16],pixels=new int[2048],keys=new int[16];
    final Deque<Integer> stack=new ArrayDeque<>();
    int pc=0x200,i,dt,st,wait=-1;
    String error="";
    static final int[] FONT={
        0xF0,0x90,0x90,0x90,0xF0,0x20,0x60,0x20,0x20,0x70,0xF0,0x10,0xF0,0x80,0xF0,0xF0,0x10,0xF0,0x10,0xF0,
        0x90,0x90,0xF0,0x10,0x10,0xF0,0x80,0xF0,0x10,0xF0,0xF0,0x80,0xF0,0x90,0xF0,0xF0,0x10,0x20,0x40,0x40,
        0xF0,0x90,0xF0,0x90,0xF0,0xF0,0x90,0xF0,0x10,0xF0,0xF0,0x90,0xF0,0x90,0x90,0xE0,0x90,0xE0,0x90,0xE0,
        0xF0,0x80,0x80,0x80,0xF0,0xE0,0x90,0x90,0x90,0xE0,0xF0,0x80,0xF0,0x80,0xF0,0xF0,0x80,0xF0,0x80,0x80};
    static final int[] DEMO={0x00,0xE0,0x60,0x1C,0x61,0x0D,0xF2,0x0A,0x00,0xE0,0xF2,0x29,0xD0,0x15,0x12,0x06};
    Chip8(int[] rom){if(rom.length==0||rom.length>3584)throw new IllegalArgumentException("ROM 1–3584 bytes");System.arraycopy(FONT,0,mem,0x50,FONT.length);System.arraycopy(rom,0,mem,0x200,rom.length);}
    void tick(){if(dt>0)dt--;if(st>0)st--;}
    void bounds(int n){if(i<0||i+n>4096)throw new IllegalStateException("Memory range");}
    void step(){
        if(!error.isEmpty())return;
        try{
            if(wait>=0){for(int k=0;k<16;k++)if(keys[k]!=0){v[wait]=k;wait=-1;return;}return;}
            if(pc<0x200||pc>4094)throw new IllegalStateException("Invalid program counter");
            int op=mem[pc]<<8|mem[pc+1];pc+=2;
            int x=op>>8&15,y=op>>4&15,n=op&15,kk=op&255,nnn=op&4095,a=v[x],b=v[y];
            switch(op>>12){
                case 0:if(op==0x00e0)Arrays.fill(pixels,0);else if(op==0x00ee){if(stack.isEmpty())throw new IllegalStateException("Stack underflow");pc=stack.pop();}else unsupported(op);break;
                case 1:pc=nnn;break;
                case 2:if(stack.size()>=16)throw new IllegalStateException("Stack overflow");stack.push(pc);pc=nnn;break;
                case 3:if(a==kk)pc+=2;break;
                case 4:if(a!=kk)pc+=2;break;
                case 5:if(n!=0)unsupported(op);if(a==b)pc+=2;break;
                case 6:v[x]=kk;break;
                case 7:v[x]=(a+kk)&255;break;
                case 8:int flag=-1;switch(n){
                    case 0:v[x]=b;break;case 1:v[x]=a|b;break;case 2:v[x]=a&b;break;case 3:v[x]=a^b;break;
                    case 4:v[x]=(a+b)&255;flag=a+b>255?1:0;break;case 5:v[x]=(a-b)&255;flag=a>=b?1:0;break;
                    case 6:v[x]=a>>1;flag=a&1;break;case 7:v[x]=(b-a)&255;flag=b>=a?1:0;break;
                    case 14:v[x]=(a<<1)&255;flag=a>>7;break;default:unsupported(op);}
                    if(flag>=0)v[15]=flag;break;
                case 9:if(n!=0)unsupported(op);if(a!=b)pc+=2;break;
                case 10:i=nnn;break;
                case 11:pc=nnn+v[0];break;
                case 12:v[x]=((int)(Math.random()*256))&kk;break;
                case 13:bounds(n);v[15]=0;for(int r=0;r<n;r++)for(int c=0;c<8;c++)if((mem[i+r]&(128>>c))!=0){int p=((b+r)%32)*64+(a+c)%64;if(pixels[p]!=0)v[15]=1;pixels[p]^=1;}break;
                case 14:if(kk==0x9e){if(a<16&&keys[a]!=0)pc+=2;}else if(kk==0xa1){if(a>=16||keys[a]==0)pc+=2;}else unsupported(op);break;
                case 15:switch(kk){
                    case 7:v[x]=dt;break;case 10:wait=x;break;case 21:dt=a;break;case 24:st=a;break;case 30:i+=a;break;
                    case 41:i=0x50+(a&15)*5;break;case 51:bounds(3);mem[i]=a/100;mem[i+1]=a/10%10;mem[i+2]=a%10;break;
                    case 85:bounds(x+1);System.arraycopy(v,0,mem,i,x+1);break;case 101:bounds(x+1);System.arraycopy(mem,i,v,0,x+1);break;
                    default:unsupported(op);}break;
                default:unsupported(op);
            }
        }catch(RuntimeException e){error=e.getMessage();}
    }
    static void unsupported(int op){throw new IllegalArgumentException(String.format("Unsupported opcode %04X",op));}
    static void test(){
        Chip8 cpu=new Chip8(DEMO);for(int x=0;x<4;x++)cpu.step();if(cpu.wait!=2)throw new AssertionError("Key wait");
        cpu.keys[10]=1;cpu.step();cpu.keys[10]=0;for(int x=0;x<3;x++)cpu.step();
        if(Arrays.stream(cpu.pixels).sum()==0||!cpu.error.isEmpty())throw new AssertionError("Display");
        Chip8 math=new Chip8(new int[]{0x60,0xff,0x61,0x01,0x80,0x14});for(int x=0;x<3;x++)math.step();
        if(math.v[0]!=0||math.v[15]!=1)throw new AssertionError("ADD carry");System.out.println("CHIP-8 tests passed");
    }
    void display(){
        JFrame frame=new JFrame("CHIP-8 · xemx.");
        JPanel panel=new JPanel(){
            protected void paintComponent(Graphics g){super.paintComponent(g);g.setColor(new Color(0x0d1614));g.fillRect(0,0,getWidth(),getHeight());g.setColor(new Color(0xb5dc99));
                for(int y=0;y<32;y++)for(int x=0;x<64;x++)if(pixels[y*64+x]!=0){int x0=x*getWidth()/64,y0=y*getHeight()/32;g.fillRect(x0,y0,(x+1)*getWidth()/64-x0,(y+1)*getHeight()/32-y0);}}
        };
        panel.setPreferredSize(new Dimension(640,320));panel.setFocusable(true);
        String physical="1234qwerasdfzxcv";int[] mapping={1,2,3,12,4,5,6,13,7,8,9,14,10,0,11,15};
        panel.addKeyListener(new KeyAdapter(){private void set(KeyEvent e,int value){int index=physical.indexOf(Character.toLowerCase(e.getKeyChar()));if(index>=0)keys[mapping[index]]=value;}public void keyPressed(KeyEvent e){set(e,1);}public void keyReleased(KeyEvent e){set(e,0);}});
        panel.addFocusListener(new FocusAdapter(){public void focusLost(FocusEvent e){Arrays.fill(keys,0);}});
        JLabel state=new JLabel("Keypad: 1234 / QWER / ASDF / ZXCV");
        frame.add(panel,BorderLayout.CENTER);frame.add(state,BorderLayout.SOUTH);frame.pack();frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);frame.setVisible(true);panel.requestFocusInWindow();
        new javax.swing.Timer(1000/60,e->{for(int j=0;j<10;j++)step();tick();panel.repaint();if(!error.isEmpty())state.setText(error);}).start();
    }
    public static void main(String[] args)throws Exception{
        if(args.length>0&&args[0].equals("--test")){test();return;}
        int[] rom=DEMO;
        if(args.length>0){byte[] data=Files.readAllBytes(Path.of(args[0]));rom=new int[data.length];for(int i=0;i<data.length;i++)rom[i]=data[i]&255;}
        Chip8 chip=new Chip8(rom);SwingUtilities.invokeLater(chip::display);
    }
}
