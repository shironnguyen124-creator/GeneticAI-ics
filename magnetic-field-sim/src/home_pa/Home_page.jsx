
import LogoImage from "./Logo_lab_home_page"
import StarField from "./Background_home_page"
import MenuBar from "./Menu_home_page" 
import GetStartedButton from "./Button_home_page"


function Home() {
  return (
    <div>
      <StarField />
      <div style={{ position: "relative" }}></div>
      <div style={{
        position: "absolute",
        top: "24px",
        left: "17%",
        transform: "translateX(-50%)",
        zIndex: 10,
        textAlign: "left",
      }}>
        <h1 className="title">WebTool</h1>
      </div>

    <div>
      <LogoImage
          position="absolute"
          src="/Lab_img.png"
          alt="Lab Logo"
          width="120px"
          height="120px"
          top="-25px"
          left="10px"
        />
      </div>

    <div>
    <MenuBar />
      </div>

    <div>
      <GetStartedButton />
      </div>
    </div>

    
  )
}

export default Home