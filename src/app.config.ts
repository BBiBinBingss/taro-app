import routes from "./routes.generated"

export default defineAppConfig({
  ...routes,
  window: {
    backgroundTextStyle: "light",
    navigationBarBackgroundColor: "#fff",
    navigationBarTitleText: "Taro App",
    navigationBarTextStyle: "black"
  }
})
