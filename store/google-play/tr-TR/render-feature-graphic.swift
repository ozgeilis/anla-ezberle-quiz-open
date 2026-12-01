import AppKit
import CoreText
let repo="/Users/ozge/.local/share/anla-quiz-build/anla-ezberle-android-production-20261127"
for weight in ["700Bold","600SemiBold","500Medium"] { CTFontManagerRegisterFontsForURL(URL(fileURLWithPath:repo+"/node_modules/@expo-google-fonts/manrope/"+weight+"/Manrope_"+weight+".ttf") as CFURL,.process,nil) }
let bmp=NSBitmapImageRep(bitmapDataPlanes:nil,pixelsWide:1024,pixelsHigh:500,bitsPerSample:8,samplesPerPixel:4,hasAlpha:true,isPlanar:false,colorSpaceName:.deviceRGB,bytesPerRow:0,bitsPerPixel:0)!
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current=NSGraphicsContext(bitmapImageRep:bmp)!
NSGradient(starting:NSColor(red:0.02,green:0.26,blue:0.29,alpha:1),ending:NSColor(red:0.03,green:0.43,blue:0.39,alpha:1))!.draw(in:NSRect(x:0,y:0,width:1024,height:500),angle:25)
NSColor.white.withAlphaComponent(0.06).setStroke()
for i in 0..<10 { let p=NSBezierPath();p.move(to:NSPoint(x:530+i*67,y:540));p.line(to:NSPoint(x:260+i*67,y:0));p.lineWidth=1;p.stroke() }
let icon=NSImage(contentsOfFile:repo+"/assets/store/play-store-icon-512.png")!;icon.draw(in:NSRect(x:630,y:90,width:330,height:330))
func text(_ value:String,_ x:CGFloat,_ y:CGFloat,_ size:CGFloat,_ color:NSColor,_ weight:NSFont.Weight){
 let font=NSFont(name:weight == .bold ? "Manrope-Bold" : "Manrope-SemiBold",size:size) ?? NSFont.systemFont(ofSize:size,weight:weight)
 (value as NSString).draw(at:NSPoint(x:x,y:y),withAttributes:[.font:font,.foregroundColor:color])
}
let gold=NSColor(red:0.96,green:0.77,blue:0.32,alpha:1)
text("KOVYNEL STUDIO",52,425,15,gold,.semibold)
text("İslami Quiz",48,292,54,.white,.bold)
text("İslami Bilgi Oyunu",52,235,26,gold,.semibold)
text("Bilgini sına. Öğren. İlerle.",52,175,25,.white,.semibold)
NSColor(red:0.08,green:0.66,blue:0.59,alpha:1).setFill();NSBezierPath(roundedRect:NSRect(x:52,y:70,width:316,height:49),xRadius:20,yRadius:20).fill()
text("Her tur yeni bir keşif",73,82,20,.white,.semibold)
NSGraphicsContext.restoreGraphicsState()
try bmp.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:repo+"/store/google-play/tr-TR/feature-graphic-1024x500.png"))
print("Created 1024x500 store graphic with current approved icon and İslami Quiz name")
