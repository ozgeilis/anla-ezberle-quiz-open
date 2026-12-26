import UIKit
// Mirrors RCTTextLayoutManager: measure, ceil to pixels, lay out again in that box, draw.
func font(_ path: String, _ size: CGFloat) -> UIFont {
  let data = NSData(contentsOfFile: path)!
  let cg = CGFont(CGDataProvider(data: data)!)!
  return CTFontCreateWithGraphicsFont(cg, size, nil, nil) as UIFont
}
func layout(_ s: String, _ f: UIFont, _ size: CGSize) -> (NSTextStorage, NSLayoutManager, NSTextContainer) {
  let p = NSMutableParagraphStyle(); let lh = ceil(f.pointSize * 1.4)
  p.minimumLineHeight = lh; p.maximumLineHeight = lh
  let c = NSTextContainer(size: size); c.lineFragmentPadding = 0; c.lineBreakMode = .byClipping
  let m = NSLayoutManager(); m.usesFontLeading = false; m.addTextContainer(c)
  let st = NSTextStorage(string: s, attributes: [.font: f, .paragraphStyle: p, .foregroundColor: UIColor.black])
  st.addLayoutManager(m); return (st, m, c)
}
func ink(_ s: String, _ f: UIFont, _ w: CGFloat) -> (Int, Int) {
  let h = ceil(f.pointSize * 1.4), W = 60, H = 60
  var px = [UInt8](repeating: 0, count: W * H * 4)
  let ctx = CGContext(data: &px, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  ctx.translateBy(x: 0, y: CGFloat(H)); ctx.scaleBy(x: 1, y: -1)
  UIGraphicsPushContext(ctx)
  let (st, m, c) = layout(s, f, CGSize(width: w, height: h))
  let r = m.glyphRange(for: c); m.drawGlyphs(forGlyphRange: r, at: CGPoint(x: 10, y: 10)); UIGraphicsPopContext(); _ = st
  var n = 0; for i in stride(from: 3, to: px.count, by: 4) where px[i] > 60 { n += 1 }
  return (r.length, n)
}
let dir = CommandLine.arguments[1]
for (name, size) in [("figtree-800", 24.0), ("figtree-800", 25.0), ("figtree-500", 15.0), ("cairo-800", 24.0), ("cairo-800", 25.0)] {
  let f = font("\(dir)/\(name).ttf", CGFloat(size))
  for s in (name.hasPrefix("cairo") ? ["ا", "ل", "ر", "ب", "I"] : ["I", "İ", "J", "L", "A", "1"]) {
    let (st, m, c) = layout(s, f, CGSize(width: 300, height: CGFloat.greatestFiniteMagnitude)); m.ensureLayout(for: c)
    let w = m.usedRect(for: c).width; _ = st
    var out = "\(name) \(size) \(s) used=\(String(format: "%.3f", w))"
    for (l, bw) in [("exact", w), ("@2x", ceil(w * 2) / 2), ("@3x", ceil(w * 3) / 3), ("-0.2", w - 0.2), ("8", 8.0), ("9", 9.0), ("46", 46.0)] as [(String, CGFloat)] { let r = ink(s, f, bw); out += " | \(l)[\(String(format: "%.2f", bw))] g\(r.0) ink\(r.1)" }
    print(out)
  }
}
