import Workspacelist from "../../Componentes/ListaWorkspaces/Workspacelist";


function HomeScreen() {
    
    return (
        <div>
            <h1>Bienvenido a Slack</h1>
            <div>
                <h3>
                    Tus espacios de trabajo
                </h3>
                    <Workspacelist/>
            </div>
        </div>
    );
}

export default HomeScreen;
