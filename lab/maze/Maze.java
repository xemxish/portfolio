import java.util.*;
import java.awt.image.BufferedImage;
import javax.imageio.ImageIO;
import java.io.File;

/** Randomized DFS perfect maze with a BFS shortest-path solver. */
public class Maze {
    final int size, width;
    final boolean[] open;
    final int start, goal;
    private static final int[][] DIRS={{1,0},{-1,0},{0,1},{0,-1}};
    Maze(int size, long seed) {
        if(size<2 || size>100)throw new IllegalArgumentException("Size 2–100");
        this.size=size; width=2*size+1; open=new boolean[width*width];
        start=width+1; goal=(width-2)*width+width-2;
        Random random=new Random(seed);
        ArrayDeque<Integer> stack=new ArrayDeque<>();
        open[start]=true;stack.push(start);
        while(!stack.isEmpty()){
            int p=stack.peek(),x=p%width,y=p/width;
            List<int[]> options=new ArrayList<>();
            for(int[] d:DIRS){int a=x+2*d[0],b=y+2*d[1];
                if(a>0&&a<width-1&&b>0&&b<width-1&&!open[b*width+a])options.add(d);}
            if(options.isEmpty()){stack.pop();continue;}
            int[] d=options.get(random.nextInt(options.size()));
            int next=(y+2*d[1])*width+x+2*d[0];
            open[(y+d[1])*width+x+d[0]]=open[next]=true;stack.push(next);
        }
    }
    List<Integer> solve() {
        int[] prev=new int[open.length];Arrays.fill(prev,-2);prev[start]=-1;
        ArrayDeque<Integer> q=new ArrayDeque<>();q.add(start);
        while(!q.isEmpty()){
            int p=q.remove(),x=p%width,y=p/width;if(p==goal)break;
            for(int[] d:DIRS){int a=x+d[0],b=y+d[1];if(a<0||a>=width||b<0||b>=width)continue;int v=b*width+a;
                if(open[v]&&prev[v]==-2){prev[v]=p;q.add(v);}}
        }
        List<Integer> p=new ArrayList<>();if(prev[goal]==-2)return p;
        for(int i=goal;i>=0;i=prev[i])p.add(i);Collections.reverse(p);return p;
    }
    void print(List<Integer> path){
        Set<Integer> route=new HashSet<>(path);
        for(int y=0;y<width;y++){StringBuilder row=new StringBuilder();for(int x=0;x<width;x++){
            int p=y*width+x;row.append(p==start?'S':p==goal?'G':route.contains(p)?'.':open[p]?' ':'#');}System.out.println(row);}
    }
    void export(String filename,List<Integer> path) throws Exception{
        Set<Integer> route=new HashSet<>(path);int scale=Math.max(2,600/width);
        BufferedImage img=new BufferedImage(width*scale,width*scale,BufferedImage.TYPE_INT_RGB);
        for(int y=0;y<img.getHeight();y++)for(int x=0;x<img.getWidth();x++){
            int p=(y/scale)*width+x/scale;
            img.setRGB(x,y,p==start?0xaed99a:p==goal?0xed91ad:route.contains(p)?0xf8cb80:open[p]?0x101722:0x343d4b);}
        ImageIO.write(img,"PNG",new File(filename));
    }
    public static void main(String[] args)throws Exception{
        if(args.length>0&&args[0].equals("--test")){
            for(int n=2;n<35;n++){Maze m=new Maze(n,n);if(m.solve().isEmpty())throw new AssertionError("Disconnected");
                int count=0;for(boolean b:m.open)if(b)count++;
                if(count!=2*n*n-1)throw new AssertionError("Not a tree");}
            System.out.println("Maze tests passed");return;
        }
        Maze m=new Maze(args.length>0?Integer.parseInt(args[0]):15,args.length>1?Long.parseLong(args[1]):42);
        List<Integer> route=m.solve();m.print(route);System.out.println("Moves: "+(route.size()-1));
        if(args.length>2)m.export(args[2],route);
    }
}
