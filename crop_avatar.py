from PIL import Image, ImageDraw
import os

img_dir = r"c:\Users\pv99\Desktop\موقع سيف\assets\images"
img_path = os.path.join(img_dir, "saif_executive_crossed_arms.jpg")

if os.path.exists(img_path):
    img = Image.open(img_path).convert("RGBA")
    w, h = img.size
    
    # Headshot crop around face (center x ~ 0.5, center y ~ 0.3, radius ~ 0.28*w)
    cx, cy = int(w * 0.51), int(h * 0.29)
    r = int(w * 0.28)
    
    box = (cx - r, cy - r, cx + r, cy + r)
    cropped = img.crop(box)
    
    size = cropped.size
    mask = Image.new('L', size, 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size[0], size[1]), fill=255)
    
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    out.paste(cropped, (0, 0), mask=mask)
    out.save(os.path.join(img_dir, "saif_avatar_crossed_arms.png"))
    print("Created saif_avatar_crossed_arms.png successfully!")
