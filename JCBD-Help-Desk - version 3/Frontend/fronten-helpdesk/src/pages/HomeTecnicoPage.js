import React, { useState, useEffect } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { FaMagnifyingGlass, FaPowerOff } from "react-icons/fa6";
import { FiAlignJustify } from "react-icons/fi";
import {
  FcHome, FcAssistant, FcBusinessman, FcAutomatic,
  FcAnswers, FcCustomerSupport, FcBullish,
  FcConferenceCall, FcPortraitMode, FcOrganization,
  FcGenealogy
} from "react-icons/fc";
import Logo from "../imagenes/logo proyecto color.jpeg";
import Logoempresarial from "../imagenes/logo empresarial.png";
import ChatbotIcon from "../imagenes/img chatbot.png";
import styles from "../styles/HomeAdmiPage.module.css";

const HomeTecnicoPage = () => {
  // Estados
  const [uiState, setUiState] = useState({
    isChatOpen: false,
    activeView: "personal",
    isSupportOpen: false,
    isAdminOpen: false,
    isConfigOpen: false,
    isMenuExpanded: false,
    isMobileMenuOpen: false,
    searchTerm: "",
    isLoading: false,
    error: null
  });

  // Datos del usuario
  const nombre = localStorage.getItem("nombre");
  const userRole = localStorage.getItem("rol") || "";
  const navigate = useNavigate();

  // Datos de ejemplo
  const tickets = [
    { id: 1, label: "Nuevo", color: "green", icon: "🟢", count: 0 },
    { id: 2, label: "En espera", color: "orange", icon: "🟡", count: 0 },
    { id: 3, label: "Borrado", color: "red", icon: "🗑", count: 0 },
    { id: 4, icon: "📝", label: "Abiertos", count: 5, color: "#4CAF50" },
    { id: 5, icon: "⏳", label: "En curso", count: 3, color: "lightgreen" },
    { id: 6, icon: "✅", label: "Cerrados", count: 12, color: "#2196F3" },
    { id: 7, icon: "⚠️", label: "Pendientes", count: 2, color: "#FF5722" },
    { id: 8, icon: "✔️", label: "Resueltos", count: 4, color: "#607D8B" },
  ];



  // Casos de ejemplo
  const casosCerrar = [
    {
      id: "2503160091",
      solicitante: "Santiago Caricena Corredor",
      elementos: "General",
      descripcion: "NO LE PERMITE REALIZA NINGUNA ACCIÓN - USUARIO TEMPORAL (1 - 0)"
    },
    {
      id: "2503160090",
      solicitante: "Santiago Caricena Corredor",
      elementos: "General",
      descripcion: "CONFIGURAR IMPRESORA (1 - 0)"
    }
  ];

  const casosCurso = [
    {
      id: "2503160088",
      solicitante: "HUN HUN Generico",
      elementos: "General",
      descripcion: "LLAMOO DE TIMBRES (1 - 0)"
    },
    {
      id: "2503160088",
      solicitante: "Wendy Johanna Alfonso Peralta",
      elementos: "General",
      descripcion: "CONFIGURAR IMPRESORA (1 - 0)"
    }
  ];

  const encuestas = [
    {
      id: "2503150021",
      solicitante: "Julian Antonio Niño Oedoy",
      elementos: "General",
      descripcion: "ALTA MEDICA (1 - 0)"
    }
  ];

  // Handlers

  const toggleChat = () => setIsChatOpen(!isChatOpen);
  const toggleState = (key) => {
    setUiState(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectChange = (event) => {
    const value = event.target.value;
    const view = value === "0" ? "personal" : value === "1" ? "global" : "todo";
    setUiState(prev => ({ ...prev, activeView: view }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!uiState.searchTerm.trim()) return;
    setUiState(prev => ({ ...prev, isLoading: true }));
    // Simular búsqueda
    setTimeout(() => {
      setUiState(prev => ({ ...prev, isLoading: false }));
    }, 1000);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  // Mapeo de rutas por rol
  const roleToPath = {
    usuario: '/home',
    tecnico: '/HomeTecnicoPage',
    administrador: '/HomeAdmiPage'
  };

  const getRouteByRole = (section) => {
    if (section === 'inicio') {
      return roleToPath[userRole] || '/home';
    } else if (section === 'crear-caso') {
      if (userRole === 'administrador' || userRole === 'tecnico') {
        return '/CrearCasoAdmin';
      } else {
        return '/CrearCasoUse';
      }
    } else if (section === "tickets") {
      return "/Tickets";
    }
    return "/";
  };

  // Componente reutilizable para items de menú
  const MenuItem = ({ to, icon: Icon, text, onClick, hasSubmenu = false, isOpen = false, children }) => (
    <li className={styles.iconosMenu}>
      {to ? (
        <Link to={to} className={styles.linkSinSubrayado} onClick={onClick}>
          <Icon className={styles.menuIcon} />
          <span className={styles.menuText}>{text}</span>
        </Link>
      ) : (
        <div className={styles.linkSinSubrayado} onClick={onClick} role="button" tabIndex="0">
          <Icon className={styles.menuIcon} />
          <span className={styles.menuText}>{text}</span>
        </div>
      )}
      {hasSubmenu && (
        <ul className={`${styles.submenu} ${isOpen ? styles.showSubmenu : ''}`}>
          {children}
        </ul>
      )}
    </li>
  );

  // Renderizar menú según el rol
  const renderMenuByRole = () => {
    const commonSupportItems = [
      <MenuItem
        key="tickets"
        to="/Tickets"
        icon={FcAnswers}
        text="Tickets"
        className={styles.submenuLink}
      />,
      <MenuItem
        key="crear-caso"
        to="/CrearCasoAdmin"
        icon={FcCustomerSupport}
        text="Crear Caso"
        className={styles.submenuLink}
      />
    ];

    switch (userRole) {
      case 'administrador':
        return (
          <ul className={styles.menuIconos}>
            <MenuItem to="/HomeAdmiPage" icon={FcHome} text="Inicio" />

            <MenuItem
              icon={FcAssistant}
              text="Soporte"
              onClick={() => toggleState('isSupportOpen')}
              hasSubmenu
              isOpen={uiState.isSupportOpen}
            >
              {commonSupportItems}
              <MenuItem
                to="/Estadisticas"
                icon={FcBullish}
                text="Estadísticas"
                className={styles.submenuLink}
              />
            </MenuItem>

            <MenuItem
              icon={FcBusinessman}
              text="Administración"
              onClick={() => toggleState('isAdminOpen')}
              hasSubmenu
              isOpen={uiState.isAdminOpen}
            >
              <MenuItem
                to="/Usuarios"
                icon={FcPortraitMode}
                text="Usuarios"
                className={styles.submenuLink}
              />
              <MenuItem
                to="/Grupos"
                icon={FcConferenceCall}
                text="Grupos"
                className={styles.submenuLink}
              />
              <MenuItem
                to="/Entidades"
                icon={FcOrganization}
                text="Entidades"
                className={styles.submenuLink}
              />
            </MenuItem>

            <MenuItem
              icon={FcAutomatic}
              text="Configuración"
              onClick={() => toggleState('isConfigOpen')}
              hasSubmenu
              isOpen={uiState.isConfigOpen}
            >
              <MenuItem
                to="/Categorias"
                icon={FcGenealogy}
                text="Categorias"
                className={styles.submenuLink}
              />
            </MenuItem>
          </ul>
        );

      case 'tecnico':
        return (
          <ul className={styles.menuIconos}>
            <MenuItem to="/HomeTecnicoPage" icon={FcHome} text="Inicio" />

            <MenuItem
              icon={FcAssistant}
              text="Soporte"
              onClick={() => toggleState('isSupportOpen')}
              hasSubmenu
              isOpen={uiState.isSupportOpen}
            >
              {commonSupportItems}
            </MenuItem>

            <MenuItem
              icon={FcBusinessman}
              text="Administración"
              onClick={() => toggleState('isAdminOpen')}
              hasSubmenu
              isOpen={uiState.isAdminOpen}
            >
              <MenuItem
                to="/Usuarios"
                icon={FcPortraitMode}
                text="Usuarios"
                className={styles.submenuLink}
              />
            </MenuItem>
          </ul>
        );

      case 'usuario':
      default:
        return (
          <ul className={styles.menuIconos}>
            <MenuItem to="/home" icon={FcHome} text="Inicio" />
            <MenuItem to="/CrearCasoUse" icon={FcCustomerSupport} text="Crear Caso" />
            <MenuItem to="/Tickets" icon={FcAnswers} text="Tickets" />
          </ul>
        );
    }
  };

  // Componente de tabla reutilizable
  const DataTable = ({ title, data, columns }) => (
    <div className={styles.tablaContainer}>
      <h2>{title}</h2>
      <table aria-label={title}>
        <thead>
          <tr>
            {columns.map((col, index) => (
              <th key={index}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={index}>
              <td>ID: {item.id}</td>
              <td>{item.solicitante}</td>
              <td>{item.elementos}</td>
              <td>{item.descripcion}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  // Componente de tarjetas reutilizable
  const StatsCards = ({ title, items }) => (
    <div className={styles.sectionContainer}>
      <h2>{title}</h2>
      <div className={styles.cardsContainer}>
        {items.map(item => (
          <div
            key={item.id}
            className={styles.card}
            style={{ borderColor: item.color }}
            aria-label={`${item.label}: ${item.count}`}
          >
            <span className="icon">{item.icon}</span>
            <span className="label">{item.label}</span>
            <span className="count">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );

  // Margen dinámico basado en el estado del menú
  const dynamicMargin = {
    marginLeft: uiState.isMenuExpanded ? "200px" : "60px",
    transition: "margin-left 0.3s ease"
  };

  return (
    <div className={styles.containerPrincipal}>
      {/* Menú Vertical */}
      <aside
        className={`${styles.menuVertical} ${uiState.isMenuExpanded ? styles.expanded : ""}`}
        onMouseEnter={() => toggleState('isMenuExpanded')}
        onMouseLeave={() => toggleState('isMenuExpanded')}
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
            aria-expanded={uiState.isMobileMenuOpen}
            aria-label="Alternar menú móvil"
          >
            <FiAlignJustify className={styles.menuIcon} />
          </button>

          <div
            className={`${styles.menuVerticalDesplegable} ${uiState.isMobileMenuOpen ? styles.mobileMenuOpen : ''}`}
          >
            {renderMenuByRole()}
          </div>

          <div className={styles.floatingContainer}>
            <div className={styles.menuLogoEmpresarial}>
              <img src={Logoempresarial} alt="Logo empresarial" />
            </div>
          </div>
        </div>
      </aside>

      {/* Header */}
      <header
        className={styles.containerInicio}
        style={dynamicMargin}
        aria-label="Barra superior"
      >
        <div className={styles.containerInicioImg}>
          <Link
            to={roleToPath[userRole] || '/home'}
            className={styles.linkSinSubrayado}
            aria-label="Ir a inicio"
          >
            <span>Inicio</span>
          </Link>
        </div>
        <div className={styles.inputContainer}>
          <form className={styles.searchContainer} onSubmit={handleSearch}>
            <input
              className={styles.search}
              type="search"
              placeholder="Buscar..."
              value={uiState.searchTerm}
              onChange={(e) => setUiState(prev => ({ ...prev, searchTerm: e.target.value }))}
              aria-label="Buscar en el sistema"
            />
            <button
              className={styles.buttonBuscar}
              title="Buscar"
              disabled={uiState.isLoading || !uiState.searchTerm.trim()}
              type="submit"
              aria-label="Ejecutar búsqueda"
            >
              <FaMagnifyingGlass className={styles.searchIcon} />
            </button>
            {uiState.isLoading && <span className={styles.loading}>Buscando...</span>}
            {uiState.error && <div className={styles.errorMessage}>{uiState.error}</div>}
          </form>

          <div className={styles.userContainer}>
            <span className={styles.username}>
              Bienvenido, <span id="nombreusuario">{nombre}</span>
            </span>
            <div className={styles.iconContainer}>
              <button
                onClick={handleLogout}
                aria-label="Cerrar sesión"
                className={styles.logoutButton}
              >
                <FaPowerOff className={styles.icon} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <div style={dynamicMargin}>
        <Outlet />

        {/* Contenido específico de la página */}
        <div className={styles.containerHomeAdmiPage}>
          <main>
            <div className={styles.flexColumna}>
              <div className={styles.row}>
                <div className={styles.col}>
                  <div className={styles.flexColumnHorizontal}>
                    <div className={styles.viewButtonsContainer}>
                      <button
                        className={`${styles.viewButton} ${uiState.activeView === "personal" ? styles.active : ""}`}
                        onClick={() => setUiState(prev => ({ ...prev, activeView: "personal" }))}
                        aria-pressed={uiState.activeView === "personal"}
                      >
                        Vista Personal
                      </button>
                      <button
                        className={`${styles.viewButton} ${uiState.activeView === "global" ? styles.active : ""}`}
                        onClick={() => setUiState(prev => ({ ...prev, activeView: "global" }))}
                        aria-pressed={uiState.activeView === "global"}
                      >
                        Vista Global
                      </button>
                      <button
                        className={`${styles.viewButton} ${uiState.activeView === "todo" ? styles.active : ""}`}
                        onClick={() => setUiState(prev => ({ ...prev, activeView: "todo" }))}
                        aria-pressed={uiState.activeView === "todo"}
                      >
                        Todo
                      </button>
                    </div>
                    <select
                      className={`${styles.viewSelect} form-select`}
                      onChange={handleSelectChange}
                      value={uiState.activeView === "personal" ? "0" : uiState.activeView === "global" ? "1" : "2"}
                      aria-label="Seleccionar vista"
                    >
                      <option value="0">Vista Personal</option>
                      <option value="1">Vista Global</option>
                      <option value="2">Todo</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="app-container">
              {/* Vista Personal */}
              {(uiState.activeView === "personal" || uiState.activeView === "todo") && (
                <>
                  <DataTable
                    title="SUS CASOS A CERRAR"
                    data={casosCerrar}
                    columns={["ID", "SOLICITANTE", "ELEMENTOS ASOCIADOS", "DESCRIPCIÓN"]}
                  />

                  <DataTable
                    title="SUS CASOS EN CURSO"
                    data={casosCurso}
                    columns={["ID", "SOLICITANTE", "ELEMENTOS ASOCIADOS", "DESCRIPCIÓN"]}
                  />

                  <DataTable
                    title="ENCUESTA DE SATISFACCIÓN"
                    data={encuestas}
                    columns={["ID", "SOLICITANTE", "ELEMENTOS ASOCIADOS", "DESCRIPCIÓN"]}
                  />
                </>
              )}

              {/* Vista Global */}
              {(uiState.activeView === "global" || uiState.activeView === "todo") && (
                <>
                  <StatsCards title="Tickets" items={tickets} />
                  <StatsCards title="Problemas" items={problems} />
                </>
              )}
            </div>
          </main>
        </div>
      </div>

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
  );
};

export default HomeTecnicoPage;