function LogoImage({ src, alt, width, height ,position,top, left}) {
return (
    <img
    src={src}
    alt={alt}
    style={{
        width: width || "80px",
        height: height || "80px",
        objectFit: "contain",
        position: position || "static", 
        top: top || "auto",             
        left: left || "auto", 
    }}
    />
)
}

export default LogoImage