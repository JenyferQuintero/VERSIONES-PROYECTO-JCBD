import React, { useState, useEffect } from "react";
import { Outlet, Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  FaPowerOff, FaFilter, FaCalendarAlt, FaSearch, FaFileExport,
  FaRegClock, FaCheckCircle, FaHistory 
} from "react-icons/fa";
import { FaMagnifyingGlass } from "react-icons/fa6";
import { FiAlignJustify } from "react-icons/fi";
import { 
  FcHome, FcAssistant, FcBusinessman, FcAutomatic, 
  FcAnswers, FcCustomerSupport, FcBullish, 
  FcConferenceCall, FcPortraitMode, FcOrganization, 
  FcGenealogy 
} from "react-icons/fc";
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import styles from "../styles/SolucionTickets.module.css";
import Logo from "../imagenes/logo proyecto color.jpeg";
import Logoempresarial from "../imagenes/logo empresarial.png";
import ChatbotIcon from "../imagenes/img chatbot.png";

// Componente reutilizable para items de menú
const MenuItem = ({ to, icon: Icon, text, onClick, hasSubmenu = false, isOpen = false, children }) => (
  <li className={styles.iconosMenu}>
    {to ? (
      <Link to={to} className={styles.linkSinSubrayado} onClick={onClick} aria-expanded={isOpen}>
        <Icon className={styles.menuIcon} aria-hidden="true" />
        <span className={styles.menuText}>{text}</span>
      </Link>
    ) : (
      <div 
        className={styles.linkSinSubrayado} 
        onClick={onClick} 
        role="button" 
        tabIndex="0"
        aria-expanded={isOpen}
      >
        <Icon className={styles.menuIcon} aria-hidden="true" />
        <span className={styles.menuText}>{text}</span>
      </div>
    )}
    {hasSubmenu && (
      <ul className={`${styles.submenu} ${isOpen ? styles.showSubmenu : ''}`} aria-hidden={!isOpen}>
        {children}
      </ul>
    )}
  </li>
);


const TicketHistorial = () => {
  // Estados agrupados lógicamente
  const [uiState, setUiState] = useState({
    isChatOpen: false,
    isMenuExpanded: false,
    isMobileMenuOpen: false,
    isSupportOpen: false,
    isAdminOpen: false,
    isConfigOpen: false,
    isLoading: false,
    showFilters: false
  });

  const [filters, setFilters] = useState({
    search: '',
    fechaInicio: '',
    fechaFin: '',
    tipoCambio: ''
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 10
  });

  const [data, setData] = useState({
    ticket: null,
    historial: [],
    fullHistorial: []
  });

  const [messages, setMessages] = useState({
    error: null,
    success: ''
  });

  const { id } = useParams();
  const navigate = useNavigate();
  const nombre = localStorage.getItem("nombre");
  const userRole = localStorage.getItem("rol") || "";
  const isAdminOrTech = ["administrador", "tecnico"].includes(userRole);

  // Mapeo de rutas por rol
  const roleToPath = {
    usuario: "/home",
    tecnico: "/HomeTecnicoPage",
    administrador: "/HomeAdmiPage"
  };

  // Obtener datos del historial
  useEffect(() => {
    const fetchHistorial = async () => {
      try {
        setUiState(prev => ({ ...prev, isLoading: true }));
        const response = await axios.get(`http://localhost:5000/api/tickets/${id}/historial`);

        if (!response.data.ticket || !Array.isArray(response.data.historial)) {
          throw new Error('Estructura de datos incorrecta del servidor');
        }

        setData({
          ticket: response.data.ticket,
          historial: response.data.historial,
          fullHistorial: response.data.historial
        });
      } catch (err) {
        console.error('Error al obtener el historial:', err);
        setMessages({ error: err.response?.data?.error || 'Error al cargar el historial' });
      } finally {
        setUiState(prev => ({ ...prev, isLoading: false }));
      }
    };

    fetchHistorial();
  }, [id]);

  // Aplicar filtros
  const applyFilters = () => {
    let filtered = [...data.fullHistorial];

    // Filtro de búsqueda
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(item =>
        (item.usuario && item.usuario.toLowerCase().includes(searchTerm)) ||
        (item.comentario && item.comentario.toLowerCase().includes(searchTerm)) ||
        Object.entries(item.cambios).some(([campo, valores]) =>
          campo.toLowerCase().includes(searchTerm) ||
          String(valores.anterior).toLowerCase().includes(searchTerm) ||
          String(valores.nuevo).toLowerCase().includes(searchTerm)
        )
      );
    }

    // Filtro de fechas
    if (filters.fechaInicio) {
      const startDate = new Date(filters.fechaInicio);
      filtered = filtered.filter(item => new Date(item.fecha_cambio) >= startDate);
    }

    if (filters.fechaFin) {
      const endDate = new Date(filters.fechaFin);
      filtered = filtered.filter(item => new Date(item.fecha_cambio) <= endDate);
    }

    // Filtro por tipo de cambio
    if (filters.tipoCambio) {
      filtered = filtered.filter(item => Object.keys(item.cambios).includes(filters.tipoCambio));
    }

    setData(prev => ({ ...prev, historial: filtered }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      fechaInicio: '',
      fechaFin: '',
      tipoCambio: ''
    });
    setData(prev => ({ ...prev, historial: prev.fullHistorial }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const exportToPDF = () => {
    if (!data.ticket || !data.historial.length) return;
    
    const doc = new jsPDF();
    const title = `Historial del Ticket #${data.ticket.id}`;
    const headers = [['Fecha', 'Usuario', 'Campo', 'Valor Anterior', 'Valor Nuevo', 'Comentario']];

    const rows = data.historial.flatMap(item =>
      Object.entries(item.cambios).map(([campo, valores]) => [
        new Date(item.fecha_cambio).toLocaleString(),
        item.usuario || 'Sistema',
        campo,
        String(valores.anterior || 'N/A'),
        String(valores.nuevo || 'N/A'),
        item.comentario || ''
      ])
    );

    doc.text(title, 14, 15);
    doc.autoTable({
      head: headers,
      body: rows,
      startY: 20,
      styles: { fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 25 },
        2: { cellWidth: 25 },
        3: { cellWidth: 30 },
        4: { cellWidth: 30 },
        5: { cellWidth: 50 }
      }
    });

    doc.save(`historial_ticket_${data.ticket.id}.pdf`);
  };

  const getExportData = () => {
    if (!data.historial.length) return [];
    
    return data.historial.flatMap(item =>
      Object.entries(item.cambios).map(([campo, valores]) => ({
        'Fecha': new Date(item.fecha_cambio).toLocaleString(),
        'Usuario': item.usuario || 'Sistema',
        'Campo': campo,
        'Valor Anterior': String(valores.anterior || 'N/A'),
        'Valor Nuevo': String(valores.nuevo || 'N/A'),
        'Comentario': item.comentario || ''
      }))
    );
  };

  const getFieldTypes = () => {
    if (!data.fullHistorial.length) return [];
    
    const fields = new Set();
    data.fullHistorial.forEach(item => {
      Object.keys(item.cambios).forEach(field => fields.add(field));
    });
    return Array.from(fields);
  };

  // Paginación
  const indexOfLastItem = pagination.currentPage * pagination.itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - pagination.itemsPerPage;
  const currentItems = data.historial.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(data.historial.length / pagination.itemsPerPage);

  const handleSearch = (e) => {
    e.preventDefault();
    applyFilters();
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const toggleChat = () => setIsChatOpen(!isChatOpen);

  const toggleState = (key) => {
    setUiState(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const getRouteByRole = (section) => {
    if (section === 'inicio') return roleToPath[userRole] || '/home';
    if (section === 'crear-caso') {
      return (userRole === 'administrador' || userRole === 'tecnico') 
        ? '/CrearCasoAdmin' 
        : '/CrearCasoUse';
    }
    if (section === "tickets") return "/Tickets";
    return "/";
  };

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

  if (uiState.isLoading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner} aria-hidden="true"></div>
        <p>Cargando historial del ticket...</p>
      </div>
    );
  }

  if (messages.error) {
    return (
      <div className={styles.errorContainer}>
        <h2>Error</h2>
        <p>{messages.error}</p>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          Volver atrás
        </button>
      </div>
    );
  }

  if (!data.ticket) {
    return (
      <div className={styles.errorContainer}>
        <h2>Error</h2>
        <p>No se pudo cargar la información del ticket</p>
        <button onClick={() => navigate(-1)} className={styles.backButton}>
          Volver atrás
        </button>
      </div>
    );
  }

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

          <div className={styles.menuLogoEmpresarial}>
            <img src={Logoempresarial} alt="Logo empresarial" />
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
            to={getRouteByRole("inicio")} 
            className={styles.linkSinSubrayado}
            aria-label="Ir a inicio"
          >
            <FcHome className={styles.menuIcon} aria-hidden="true" />
            <span>Inicio</span>
          </Link>
        </div>
        <div className={styles.inputContainer}>
          <form className={styles.searchContainer} onSubmit={handleSearch}>
            <input
              className={styles.search}
              type="search"
              placeholder="Buscar..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              aria-label="Buscar en el sistema"
            />
            <button
              className={styles.buttonBuscar}
              title="Buscar"
              type="submit"
              aria-label="Ejecutar búsqueda"
            >
              <FaMagnifyingGlass className={styles.searchIcon} />
            </button>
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
        <div className={styles.container} style={dynamicMargin}>
          <div className={styles.header}>
            <div className={styles.headerTop}>
              <h1>Historial del Ticket #{data.ticket.id}</h1>
              <div className={styles.exportButtons}>
                <CSVLink
                  data={getExportData()}
                  filename={`historial_ticket_${data.ticket.id}.csv`}
                  className={styles.exportButton}
                  aria-label="Exportar a CSV"
                >
                  <FaFileExport /> Exportar a CSV
                </CSVLink>
                <button
                  onClick={exportToPDF}
                  className={styles.exportButton}
                  aria-label="Exportar a PDF"
                >
                  <FaFileExport /> Exportar a PDF
                </button>
              </div>
            </div>

            <div className={styles.ticketInfo}>
              <h2>{data.ticket.titulo}</h2>
              <div className={styles.metaInfo}>
                <span><strong>Estado:</strong> {data.ticket.estado}</span>
                <span><strong>Fecha creación:</strong> {new Date(data.ticket.fecha_creacion).toLocaleString()}</span>
              </div>
            </div>

            <div className={styles.filterBar}>
              <div className={styles.searchBox}>
                <FaSearch className={styles.searchIcon} aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Buscar en historial..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && applyFilters()}
                  aria-label="Buscar en historial"
                />
              </div>

              <button
                onClick={() => toggleState('showFilters')}
                className={styles.filterToggle}
                aria-expanded={uiState.showFilters}
                aria-controls="advancedFilters"
              >
                <FaFilter /> {uiState.showFilters ? 'Ocultar filtros' : 'Mostrar filtros'}
              </button>

              <button
                onClick={applyFilters}
                className={styles.applyButton}
                aria-label="Aplicar filtros"
              >
                Aplicar filtros
              </button>

              <button
                onClick={resetFilters}
                className={styles.resetButton}
                aria-label="Limpiar filtros"
              >
                Limpiar filtros
              </button>
            </div>

            {uiState.showFilters && (
              <div id="advancedFilters" className={styles.advancedFilters}>
                <div className={styles.filterGroup}>
                  <label>
                    <FaCalendarAlt aria-hidden="true" /> Fecha desde:
                    <input
                      type="date"
                      value={filters.fechaInicio}
                      onChange={(e) => setFilters({ ...filters, fechaInicio: e.target.value })}
                      aria-label="Filtro fecha desde"
                    />
                  </label>
                </div>

                <div className={styles.filterGroup}>
                  <label>
                    <FaCalendarAlt aria-hidden="true" /> Fecha hasta:
                    <input
                      type="date"
                      value={filters.fechaFin}
                      onChange={(e) => setFilters({ ...filters, fechaFin: e.target.value })}
                      aria-label="Filtro fecha hasta"
                    />
                  </label>
                </div>

                <div className={styles.filterGroup}>
                  <label>
                    Tipo de cambio:
                    <select
                      value={filters.tipoCambio}
                      onChange={(e) => setFilters({ ...filters, tipoCambio: e.target.value })}
                      aria-label="Filtrar por tipo de cambio"
                    >
                      <option value="">Todos</option>
                      {getFieldTypes().map((field, index) => (
                        <option key={index} value={field}>{field}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className={styles.historyContainer}>
            {data.historial.length === 0 ? (
              <div className={styles.emptyMessage}>
                No se encontraron registros históricos para este ticket
              </div>
            ) : (
              <>
                <div className={styles.timeline}>
                  {currentItems.map((item, index) => (
                    <div key={index} className={styles.timelineItem}>
                      <div className={styles.timelineHeader}>
                        <div className={styles.timelineDot} aria-hidden="true"></div>
                        <div className={styles.timelineDate}>
                          {new Date(item.fecha_cambio).toLocaleString()}
                        </div>
                        <div className={styles.timelineUser}>
                          {item.usuario || 'Sistema'}
                        </div>
                      </div>

                      <div className={styles.timelineContent}>
                        {item.cambios && Object.entries(item.cambios).map(([campo, valores]) => (
                          <div key={campo} className={styles.changeItem}>
                            <span className={styles.changeField}>{campo}:</span>
                            <span className={styles.oldValue}>{valores.anterior || 'N/A'}</span>
                            <span className={styles.arrow} aria-hidden="true">→</span>
                            <span className={styles.newValue}>{valores.nuevo || 'N/A'}</span>
                          </div>
                        ))}

                        {item.comentario && (
                          <div className={styles.comment}>
                            <strong>Comentario:</strong> {item.comentario}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.paginationControls}>
                  <button
                    onClick={() => setPagination({ ...pagination, currentPage: pagination.currentPage - 1 })}
                    disabled={pagination.currentPage === 1}
                    aria-label="Página anterior"
                  >
                    Anterior
                  </button>

                  <span aria-live="polite">
                    Página {pagination.currentPage} de {totalPages}
                  </span>

                  <button
                    onClick={() => setPagination({ ...pagination, currentPage: pagination.currentPage + 1 })}
                    disabled={pagination.currentPage === totalPages}
                    aria-label="Página siguiente"
                  >
                    Siguiente
                  </button>

                  <select
                    value={pagination.itemsPerPage}
                    onChange={(e) => setPagination({
                      ...pagination,
                      itemsPerPage: Number(e.target.value),
                      currentPage: 1
                    })}
                    aria-label="Elementos por página"
                  >
                    <option value="5">5 por página</option>
                    <option value="10">10 por página</option>
                    <option value="20">20 por página</option>
                    <option value="50">50 por página</option>
                  </select>
                </div>
              </>
            )}
          </div>

          <div className={styles.footer}>
            <button onClick={() => navigate(-1)} className={styles.backButton}>
              Volver al ticket
            </button>
          </div>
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

export default TicketHistorial;