import java.awt.image.BufferedImage;
import java.io.File;
import java.util.Arrays;
import javax.imageio.ImageIO;

/** Software triangle renderer: perspective projection, barycentric coverage and reciprocal depth. */
public class Raster {
    static final double[][] CUBE={{-1,-1,-1},{1,-1,-1},{1,1,-1},{-1,1,-1},{-1,-1,1},{1,-1,1},{1,1,1},{-1,1,1}};
    static final int[][] CUBE_F={{0,2,1},{0,3,2},{4,5,6},{4,6,7},{0,1,5},{0,5,4},{3,7,6},{3,6,2},{0,4,7},{0,7,3},{1,2,6},{1,6,5}};
    static final double[][] PYR={{-1,-1,-1},{1,-1,-1},{1,-1,1},{-1,-1,1},{0,1.35,0}};
    static final int[][] PYR_F={{0,1,2},{0,2,3},{0,4,1},{1,4,2},{2,4,3},{3,4,0}};
    static final int[][] COLORS={{95,202,204},{105,144,240},{231,147,179},{200,177,111},{140,209,145},{186,155,240}};
    static double edge(double[] a,double[] b,double x,double y){return (b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);}
    static double[] minus(double[] a,double[] b){return new double[]{a[0]-b[0],a[1]-b[1],a[2]-b[2]};}
    static double[] cross(double[] a,double[] b){return new double[]{a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]};}
    static BufferedImage render(int w,int h,double angle,double pitch,boolean pyramid){
        if(w<=0||h<=0||w>2048||h>2048)throw new IllegalArgumentException("Dimensions 1–2048");
        BufferedImage img=new BufferedImage(w,h,BufferedImage.TYPE_INT_RGB);
        float[] depth=new float[w*h];Arrays.fill(depth,Float.POSITIVE_INFINITY);
        int[] pixels=new int[w*h];Arrays.fill(pixels,0x0e121a);
        double[][] mesh=pyramid?PYR:CUBE;int[][] faces=pyramid?PYR_F:CUBE_F;
        double[][] v=new double[mesh.length][3],p=new double[mesh.length][3];
        double ca=Math.cos(angle),sa=Math.sin(angle),cb=Math.cos(pitch),sb=Math.sin(pitch),scale=Math.min(w,h)*1.34;
        for(int i=0;i<mesh.length;i++){double x=mesh[i][0],y=mesh[i][1],z=mesh[i][2],X=x*ca+z*sa,Z=z*ca-x*sa;
            v[i]=new double[]{X,y*cb-Z*sb,y*sb+Z*cb+4.3};
            p[i]=new double[]{w/2.0+v[i][0]/v[i][2]*scale,h/2.0-v[i][1]/v[i][2]*scale,v[i][2]};}
        for(int f=0;f<faces.length;f++){
            int i=faces[f][0],j=faces[f][1],k=faces[f][2];double[] a=p[i],b=p[j],c=p[k];double area=edge(a,b,c[0],c[1]);
            if(Math.abs(area)<1e-7)continue;
            double[] normal=cross(minus(v[j],v[i]),minus(v[k],v[i]));
            double len=Math.sqrt(normal[0]*normal[0]+normal[1]*normal[1]+normal[2]*normal[2]);
            double shade=Math.min(1,.25+.75*Math.abs((normal[0]*.4+normal[1]*.6-normal[2]*.7)/len));
            int[] rgb=COLORS[(f/2)%COLORS.length];int color=((int)Math.round(rgb[0]*shade)<<16)|((int)Math.round(rgb[1]*shade)<<8)|(int)Math.round(rgb[2]*shade);
            int minX=Math.max(0,(int)Math.floor(Math.min(a[0],Math.min(b[0],c[0])))),maxX=Math.min(w-1,(int)Math.ceil(Math.max(a[0],Math.max(b[0],c[0]))));
            int minY=Math.max(0,(int)Math.floor(Math.min(a[1],Math.min(b[1],c[1])))),maxY=Math.min(h-1,(int)Math.ceil(Math.max(a[1],Math.max(b[1],c[1]))));
            for(int y=minY;y<=maxY;y++)for(int x=minX;x<=maxX;x++){
                double l=edge(b,c,x+.5,y+.5)/area,m=edge(c,a,x+.5,y+.5)/area,n=1-l-m;
                if(Math.min(l,Math.min(m,n))< -1e-6)continue;
                double z=1/(l/a[2]+m/b[2]+n/c[2]);int pos=y*w+x;
                if(z<depth[pos]){depth[pos]=(float)z;pixels[pos]=color;}
            }
        }
        img.setRGB(0,0,w,h,pixels,0,w);return img;
    }
    public static void main(String[] args)throws Exception{
        if(args.length>0&&args[0].equals("--test")){
            for(boolean pyramid:new boolean[]{false,true}){BufferedImage image=render(320,240,.6,.4,pyramid);int count=0;for(int y=0;y<240;y++)for(int x=0;x<320;x++)if((image.getRGB(x,y)&0xffffff)!=0x0e121a)count++;if(count<1000)throw new AssertionError("No mesh");}
            System.out.println("Raster tests passed");return;
        }
        String output=args.length>0?args[0]:"raster.png";double yaw=args.length>1?Double.parseDouble(args[1]):.6,pitch=args.length>2?Double.parseDouble(args[2]):.4;
        ImageIO.write(render(640,480,yaw,pitch,args.length>3&&args[3].equals("pyramid")),"PNG",new File(output));System.out.println("Wrote "+output);
    }
}
