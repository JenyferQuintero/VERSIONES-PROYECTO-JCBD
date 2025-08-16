import React, { useState, useEffect } from "react";
import axios from "axios";
import Logo from "../imagenes/logo proyecto color.jpeg";
import Logoempresarial from "../imagenes/logo empresarial.png";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { FaMagnifyingGlass, FaPowerOff } from "react-icons/fa6";
import { FiAlignJustify } from "react-icons/fi";
import { 
  FcHome, FcAssistant, FcBusinessman, FcAutomatic, 
  FcAnswers, FcCustomerSupport, FcExpired, FcGenealogy, 
  FcBullish, FcConferenceCall, FcPortraitMode, FcOrganization 
} from "react-icons/fc";
import ChatbotIcon from "../imagenes/img chatbot.png";
import styles from "../styles/HomePage.module.css";

const Breadcrumbs = () => {
  const location = useLocation();
  const pathNameMap = {
    CrearCasoUse: "Crear Caso",
    Tickets: "Tickets",
    EncuestaSatisfaccion: "Encuesta de Satisfacción",
    SolucionTickets: "Solución de Tickets",
  };

  const formatCrumbName = (crumb) => {
    if (pathNameMap[crumb]) return pathNameMap[crumb];
    if (/^\d+$/.test(crumb)) return `#${crumb}`;
    return crumb.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  };

  let currentLink = "";
  const crumbs = location.pathname
    .split("/")
    .filter((crumb) => crumb !== "" && crumb !== "home")
    .map((crumb, index, array) => {
      currentLink += `/${crumb}`;
      const isLast = index === array.length - 1;
      return (
        <div className={styles.crumb} key={crumb}>
          {isLast ? (
            <span aria-current="page">{formatCrumbName(crumb)}</span>
          ) : (
            <Link to={currentLink}>{formatCrumbName(crumb)}</Link>
          )}
          {!isLast && <span className={styles.separator} aria-hidden="true">/</span>}
        </div>
      );
    });

  return (
    <nav className={styles.breadcrumbs} aria-label="Migas de pan">
      <div className={styles.crumb}>
        <Link to="/home">Inicio</Link>
        {crumbs.length > 0 && <span className={styles.separator} aria-hidden="true">/</span>}
      </div>
      {crumbs}
    </nav>
  );
};

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Estados consolidados
  const [state, setState] = useState({
    isChatOpen: false,
    isMenuExpanded: false,
    isMobileMenuOpen: false,
    searchTerm: "",
    isLoading: false,
    error: null,
    activeTab: null,
    isSupportOpen: false,
    isAdminOpen: false,
    isConfigOpen: false,
    completedSurveys: [],
    searchResults: [],
    tableData: {
      nuevo: [],
      enProceso: [],
      enEspera: [],
      resueltos: [],
      cerrados: [],
      borrados: [],
      encuesta: [],
    }
  });

  const userRole = localStorage.getItem("rol") || "usuario";
  const nombre = localStorage.getItem("nombre");
  const userId = localStorage.getItem("id_usuario");

  // Handlers
  const toggleChat = () => setIsChatOpen(!isChatOpen);
  const toggleState = (key) => {
    setState(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const updateState = (key, value) => {
    setState(prev => ({ ...prev, [key]: value }));
  };

  const toggleSupport = (e) => {
    e?.stopPropagation();
    setState(prev => ({
      ...prev,
      isSupportOpen: !prev.isSupportOpen,
      isAdminOpen: false,
      isConfigOpen: false
    }));
  };

  const toggleAdmin = (e) => {
    e?.stopPropagation();
    setState(prev => ({
      ...prev,
      isAdminOpen: !prev.isAdminOpen,
      isSupportOpen: false,
      isConfigOpen: false
    }));
  };

  const toggleConfig = (e) => {
    e?.stopPropagation();
    setState(prev => ({
      ...prev,
      isConfigOpen: !prev.isConfigOpen,
      isSupportOpen: false,
      isAdminOpen: false
    }));
  };

  const handleTicketClick = (ticket) => {
    const editRoute = userRole === "usuario" ? "/CrearCasoUse" : "/CrearCasoAdmin";
    navigate(editRoute, {
      state: {
        ticketData: ticket,
        mode: "edit",
      },
    });
  };

  const markSurveyAsCompleted = (surveyId) => {
    setState(prev => ({
      ...prev,
      completedSurveys: [...prev.completedSurveys, surveyId]
    }));
  };

  const handleTabClick = (tabKey) => {
    setState(prev => ({
      ...prev,
      activeTab: prev.activeTab === tabKey ? null : tabKey
    }));
  };

  // Efectos
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://localhost:5000/usuarios/estado_tickets", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            usuario_id: userId,
            rol: userRole
          }
        });

        const agrupados = {
          nuevo: [],
          enProceso: [],
          enEspera: [],
          resueltos: [],
          cerrados: [],
          borrados: [],
          encuesta: [],
        };

        response.data.forEach((ticket) => {
          const estado = ticket.estado?.toLowerCase() || ticket.estado_ticket?.toLowerCase();
          
          let estadoFrontend;
          switch(estado) {
            case 'nuevo':
            case 'new':
              estadoFrontend = 'nuevo';
              break;
            case 'en curso':
            case 'en_proceso':
            case 'proceso':
              estadoFrontend = 'enProceso';
              break;
            case 'en espera':
            case 'espera':
            case 'pendiente':
              estadoFrontend = 'enEspera';
              break;
            case 'resuelto':
            case 'solucionado':
              estadoFrontend = 'resueltos';
              break;
            case 'cerrado':
              estadoFrontend = 'cerrados';
              break;
            case 'borrado':
            case 'eliminado':
              estadoFrontend = 'borrados';
              break;
            case 'encuesta':
              estadoFrontend = 'encuesta';
              break;
            default:
              estadoFrontend = estado;
          }

          if (estadoFrontend && agrupados[estadoFrontend] !== undefined) {
            agrupados[estadoFrontend].push({
              id: ticket.id || ticket.id_ticket,
              solicitante: ticket.solicitante || ticket.nombre_completo,
              descripcion: ticket.descripcion,
              titulo: ticket.titulo,
              prioridad: ticket.prioridad,
              fecha_creacion: ticket.fecha_creacion,
              tecnico: ticket.tecnico || ticket.asignadoA || 'Sin asignar'
            });
          }
        });

        setState(prev => ({ ...prev, tableData: agrupados }));
      } catch (error) {
        console.error("Error al obtener los tickets:", error);
        setState(prev => ({ ...prev, error: "Error al cargar los tickets" }));
      }
    };

    fetchTickets();
  }, [userId, userRole, location.pathname]);

  // Funciones auxiliares
  const getRouteByRole = (section) => {
    const routes = {
      inicio: {
        administrador: "/HomeAdmiPage",
        tecnico: "/HomeTecnicoPage",
        default: "/home"
      },
      "crear-caso": {
        administrador: "/CrearCasoAdmin",
        tecnico: "/CrearCasoAdmin",
        default: "/CrearCasoUse"
      },
      tickets: "/Tickets",
      default: "/"
    };

    if (section === "inicio" || section === "crear-caso") {
      return routes[section][userRole] || routes[section].default;
    }
    return routes[section] || routes.default;
  };

  // Renderizado
  const renderTable = (data, title) => {
    if (!data || data.length === 0) {
      return (
        <div className={styles.tablaContainer}>
          <h2>{title.toUpperCase()}</h2>
          <p>No hay tickets en este estado.</p>
        </div>
      );
    }

    return (
      <div className={styles.tablaContainer}>
        <h2>{title.toUpperCase()}</h2>
        <div className={styles.tableResponsive}>
          <table>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">SOLICITANTE</th>
                <th scope="col">DESCRIPCIÓN</th>
                <th scope="col">PRIORIDAD</th>
                <th scope="col">TÉCNICO ASIGNADO</th>
                <th scope="col">ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr key={index}>
                  <td>#{item.id}</td>
                  <td>{item.solicitante}</td>
                  <td>{item.descripcion}</td>
                  <td>
                    <span className={`${styles.priority} ${styles[item.prioridad?.toLowerCase()] || ''}`}>
                      {item.prioridad}
                    </span>
                  </td>
                  <td>{item.tecnico}</td>
                  <td>
                    <button 
                      onClick={() => handleTicketClick(item)}
                      className={styles.editButton}
                      aria-label={`Editar ticket ${item.id}`}
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSurveyTable = (data, title) => {
    const pendingSurveys = data.filter(
      (survey) => !state.completedSurveys.includes(survey.id)
    );

    if (pendingSurveys.length === 0) {
      return (
        <div className={styles.tablaContainer}>
          <h2>{title.toUpperCase()}</h2>
          <p>No hay encuestas pendientes.</p>
        </div>
      );
    }

    return (
      <div className={styles.tablaContainer}>
        <h2>{title.toUpperCase()}</h2>
        <div className={styles.tableResponsive}>
          <table>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">SOLICITANTE</th>
                <th scope="col">DESCRIPCIÓN</th>
                <th scope="col">TÉCNICO ASIGNADO</th>
                <th scope="col">ACCIÓN</th>
              </tr>
            </thead>
            <tbody>
              {pendingSurveys.map((item, index) => (
                <tr key={index}>
                  <td>#{item.id}</td>
                  <td>{item.solicitante}</td>
                  <td>{item.descripcion}</td>
                  <td>{item.tecnico}</td>
                  <td>
                    <Link
                      to={`/EncuestaSatisfaccion/${item.id}`}
                      onClick={() => markSurveyAsCompleted(item.id)}
                      className={styles.surveyLink}
                      aria-label={`Realizar encuesta para ticket ${item.id}`}
                    >
                      Realizar Encuesta
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const tickets = [
    { label: "Nuevo", color: "green", icon: "🟢", count: state.tableData.nuevo.length, key: "nuevo" },
    { label: "En proceso", color: "lightgreen", icon: "⭕", count: state.tableData.enProceso.length, key: "enProceso" },
    { label: "En espera", color: "orange", icon: "🟡", count: state.tableData.enEspera.length, key: "enEspera" },
    { label: "Resueltas", color: "gray", icon: "⚪", count: state.tableData.resueltos.length, key: "resueltos" },
    { label: "Cerrado", color: "black", icon: "⚫", count: state.tableData.cerrados.length, key: "cerrados" },
    { label: "Borrado", color: "red", icon: "🗑", count: state.tableData.borrados.length, key: "borrados" },
    { label: "Encuesta", color: "purple", icon: "📅", count: state.tableData.encuesta.length, key: "encuesta" },
  ];

  const renderMenuByRole = () => {
    const menuItems = {
      administrador: [
        {
          path: "/HomeAdmiPage",
          icon: <FcHome className={styles.menuIcon} />,
          text: "Inicio"
        },
        {
          text: "Soporte",
          icon: <FcAssistant className={styles.menuIcon} />,
          submenu: [
            { path: "/Tickets", icon: <FcAnswers className={styles.menuIcon} />, text: "Tickets" },
            { path: "/CrearCasoAdmin", icon: <FcCustomerSupport className={styles.menuIcon} />, text: "Crear Caso" },
            { path: "/Estadisticas", icon: <FcBullish className={styles.menuIcon} />, text: "Estadísticas" }
          ]
        },
        {
          text: "Administración",
          icon: <FcBusinessman className={styles.menuIcon} />,
          submenu: [
            { path: "/Usuarios", icon: <FcPortraitMode className={styles.menuIcon} />, text: "Usuarios" },
            { path: "/Grupos", icon: <FcConferenceCall className={styles.menuIcon} />, text: "Grupos" },
            { path: "/Entidades", icon: <FcOrganization className={styles.menuIcon} />, text: "Entidades" }
          ]
        },
        {
          text: "Configuración",
          icon: <FcAutomatic className={styles.menuIcon} />,
          submenu: [
            { path: "/Categorias", icon: <FcGenealogy className={styles.menuIcon} />, text: "Categorias" }
          ]
        }
      ],
      tecnico: [
        {
          path: "/HomeTecnicoPage",
          icon: <FcHome className={styles.menuIcon} />,
          text: "Inicio"
        },
        {
          text: "Soporte",
          icon: <FcAssistant className={styles.menuIcon} />,
          submenu: [
            { path: "/Tickets", icon: <FcAnswers className={styles.menuIcon} />, text: "Tickets" },
            { path: "/CrearCasoAdmin", icon: <FcCustomerSupport className={styles.menuIcon} />, text: "Crear Caso" }
          ]
        },
        {
          text: "Administración",
          icon: <FcBusinessman className={styles.menuIcon} />,
          submenu: [
            { path: "/Usuarios", icon: <FcPortraitMode className={styles.menuIcon} />, text: "Usuarios" }
          ]
        }
      ],
      usuario: [
        {
          path: "/home",
          icon: <FcHome className={styles.menuIcon} />,
          text: "Inicio"
        },
        {
          path: "/CrearCasoUse",
          icon: <FcCustomerSupport className={styles.menuIcon} />,
          text: "Crear Caso"
        },
        {
          path: "/Tickets",
          icon: <FcAnswers className={styles.menuIcon} />,
          text: "Tickets"
        }
      ]
    };

    const currentMenu = menuItems[userRole] || menuItems.usuario;

    return (
      <ul className={styles.menuIconos}>
        {currentMenu.map((item, index) => (
          <li key={index} className={styles.iconosMenu}>
            {item.path ? (
              <Link to={item.path} className={styles.linkSinSubrayado}>
                {item.icon}
                <span className={styles.menuText}>{item.text}</span>
              </Link>
            ) : (
              <>
                <button
                  className={styles.linkSinSubrayado}
                  onClick={item.text === "Soporte" ? toggleSupport : 
                          item.text === "Administración" ? toggleAdmin : 
                          toggleConfig}
                  aria-expanded={
                    item.text === "Soporte" ? state.isSupportOpen :
                    item.text === "Administración" ? state.isAdminOpen :
                    state.isConfigOpen
                  }
                  aria-haspopup="true"
                >
                  {item.icon}
                  <span className={styles.menuText}>{item.text}</span>
                </button>
                {item.submenu && (
                  <ul 
                    className={`${styles.submenu} ${
                      item.text === "Soporte" && state.isSupportOpen ? styles.showSubmenu :
                      item.text === "Administración" && state.isAdminOpen ? styles.showSubmenu :
                      state.isConfigOpen ? styles.showSubmenu : ''
                    }`}
                    role="menu"
                  >
                    {item.submenu.map((subItem, subIndex) => (
                      <li key={subIndex} role="none">
                        <Link 
                          to={subItem.path} 
                          className={styles.submenuLink}
                          role="menuitem"
                        >
                          {subItem.icon}
                          <span className={styles.menuText}>{subItem.text}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    );
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className={styles.containerPrincipal}>
      {/* Menú Vertical */}
      <aside
        className={`${styles.menuVertical} ${state.isMenuExpanded ? styles.expanded : ""}`}
        onMouseEnter={() => updateState('isMenuExpanded', true)}
        onMouseLeave={() => updateState('isMenuExpanded', false)}
        aria-label="Menú principal"
      >
        <div className={styles.containerFluidMenu}>
          <div className={styles.logoContainer}>
            <img src={Logo} alt="Logo del sistema" />
          </div>

          <button
            className={`${styles.menuButton} ${styles.mobileMenuButton}`}
            type="button"
            onClick={() => toggleState('isMobileMenuOpen')}
            aria-label="Menú móvil"
            aria-expanded={state.isMobileMenuOpen}
          >
            <FiAlignJustify className={styles.menuIcon} />
          </button>

          <div className={`${styles.menuVerticalDesplegable} ${state.isMobileMenuOpen ? styles.mobileMenuOpen : ''}`}>
            {renderMenuByRole()}
          </div>

          <div className={styles.floatingContainer}>
            <div className={styles.menuLogoEmpresarial}>
              <img src={Logoempresarial} alt="Logo Empresarial" />
            </div>
          </div>
        </div>
      </aside>

      {/* Contenido principal */}
      <div style={{
        marginLeft: state.isMenuExpanded ? "200px" : "60px",
        transition: "margin-left 0.3s ease",
      }}>
        <Outlet />
      </div>

      {/* Header */}
      <header
        className={styles.containerInicio}
        style={{ marginLeft: state.isMenuExpanded ? "200px" : "60px" }}
      >
        <div className={styles.containerInicioImg}>
          <Link to={getRouteByRole("inicio")} className={styles.linkSinSubrayado}>
            <FcHome className={styles.menuIcon} />
            <span>Inicio</span>
          </Link>
        </div>
        <div className={styles.inputContainer}>
          <div className={styles.searchContainer}>
            <input
              className={styles.search}
              type="text"
              placeholder="Buscar..."
              value={state.searchTerm}
              onChange={(e) => updateState('searchTerm', e.target.value)}
              aria-label="Buscar tickets"
            />
            <button
              className={styles.buttonBuscar}
              title="Buscar"
              disabled={state.isLoading || !state.searchTerm.trim()}
              aria-label="Buscar"
            >
              <FaMagnifyingGlass className={styles.searchIcon} />
            </button>
            {state.isLoading && <span className={styles.loading}>Buscando...</span>}
            {state.error && <div className={styles.errorMessage}>{state.error}</div>}
          </div>

          <div className={styles.userContainer}>
            <span className={styles.username}>
              Bienvenido, <span id="nombreusuario">{nombre}</span>
            </span>
            <div className={styles.iconContainer}>
              <button onClick={handleLogout} aria-label="Cerrar sesión">
                <FaPowerOff className={styles.icon} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumbs */}
      <div style={{ marginLeft: state.isMenuExpanded ? "200px" : "60px" }}>
        <Breadcrumbs />
      </div>

      {/* Contenido principal */}
      <div
        className={styles.container}
        style={{ marginLeft: state.isMenuExpanded ? "200px" : "60px" }}
      >
        <div className={styles.sectionContainer}>
          <div className={styles.ticketContainer}>
            <li className={styles.creacion}>
              <Link to={getRouteByRole("crear-caso")} className={styles.linkSinSubrayado}>
                <FcCustomerSupport className={styles.menuIcon} />
                <span className={styles.creacionDeTicket}>Crear Caso</span>
              </Link>
            </li>
          </div>

          <h2>Tickets</h2>
          <div className={styles.cardsContainer}>
            {tickets.map((ticket, index) => (
              <button
                key={index}
                className={`${styles.card} ${state.activeTab === ticket.key ? styles.activeCard : ""}`}
                style={{ borderColor: ticket.color }}
                onClick={() => handleTabClick(ticket.key)}
                aria-pressed={state.activeTab === ticket.key}
                aria-label={`Mostrar tickets ${ticket.label.toLowerCase()}`}
              >
                <span className={styles.icon} aria-hidden="true">{ticket.icon}</span>
                <span className={styles.label}>{ticket.label}</span>
                <span className={styles.count}>{ticket.count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mostrar la tabla correspondiente al tab activo */}
        {state.activeTab === "nuevo" && renderTable(state.tableData.nuevo, "Nuevo")}
        {state.activeTab === "enProceso" && renderTable(state.tableData.enProceso, "En proceso")}
        {state.activeTab === "enEspera" && renderTable(state.tableData.enEspera, "En Espera")}
        {state.activeTab === "resueltos" && renderTable(state.tableData.resueltos, "Resueltos")}
        {state.activeTab === "cerrados" && renderTable(state.tableData.cerrados, "Cerrados")}
        {state.activeTab === "borrados" && renderTable(state.tableData.borrados, "Borrados")}
        {state.activeTab === "encuesta" && renderSurveyTable(state.tableData.encuesta, "Encuesta de Satisfacción")}

              {/* Chatbot */}
      <div className={styles.chatbotContainer}>
        <img src={ChatbotIcon} alt="Chatbot" className={styles.chatbotIcon} onClick={toggleChat} />
        {isChatOpen && (
          <div className={styles.chatWindow}>
            <div className={styles.chatHeader}>
              <h4>Chat de Soporte</h4>
              <button onClick={toggleChat} className={styles.closeChat}>&times;</button>
            </div>
            <div className={styles.chatBody}>
              <p>Bienvenido al chat de soporte. ¿En qué podemos ayudarte?</p>
            </div>
            <div className={styles.chatInput}>
              <input type="text" placeholder="Escribe un mensaje..." />
              <button>Enviar</button>
            </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;