import Workspacelist from "../../Componentes/ListaWorkspaces/Workspacelist";
import "./HomeScreen.css";

function HomeScreen() {
  return (
    <div className="home-container">
      <h1 className="home-title">Bienvenido a Slack</h1>
      <div className="home-list-wrapper">
        <Workspacelist />
      </div>
    </div>
  );
}

export default HomeScreen;
