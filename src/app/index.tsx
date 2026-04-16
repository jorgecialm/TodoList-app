/**
 * ============================================
 * APLICACIÓN DE LISTA DE TAREAS (TODO LIST)
 * ============================================
 * Esta aplicación permite al usuario:
 * - Crear nuevas tareas
 * - Marcar tareas como completadas
 * - Eliminar tareas
 * - Persistir tareas en el almacenamiento local
 */

// Importar React y hooks de React para manejo de estado
import React from 'react';

// Importar componente personalizado Screen (contenedor principal)
import Screen from '@/components/ui/Screen';

// Importar componentes de React Native para construir la interfaz de usuario
import { Text, TextInput, View, FlatList, TouchableOpacity, StyleSheet } from 'react-native';

// Importar servicio de almacenamiento local para persistir datos
import { storage } from '@/lib/storage';

/**
 * Tipo de dato para representar una tarea
 * @property id - Identificador único de la tarea
 * @property titulo - Texto descriptivo de la tarea
 * @property completed - Indicador de si la tarea fue completada
 */
type Todo = {
  id: string;
  titulo: string;
  completed: boolean;
};

/**
 * Componente principal de la aplicación
 * Maneja toda la lógica de la lista de tareas incluyendo:
 * - Estado de tareas
 * - Agregar nuevas tareas
 * - Completar/descompletar tareas
 * - Eliminar tareas
 * - Cargar tareas guardadas del almacenamiento
 */
export default function Home() {
  // Estado para guardar el texto que el usuario escribe en el input en tiempo real
  const [titulo, setText] = React.useState('');

  // Estado para guardar el array de todas las tareas
  // Cada tarea contiene: id, titulo y estado de completada
  const [todos, setTodos] = React.useState<Todo[]>([]);

  /**
   * Alterna el estado de completada de una tarea (marca/desmarca como completada)
   * @param id - Identificador único de la tarea
   */
  const toggleTodo = async (id: string) => {
    // Mapea el array de tareas: si el id coincide, invierte el estado completed
    // Si no coincide, mantiene la tarea sin cambios
    const newTodos = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo,
    );

    setTodos(newTodos);
    await storage.set('todos', newTodos);
  };

  /**
   * Agrega una nueva tarea a la lista
   * Solo agrega si el texto no está vacío
   */
  const addTodo = async () => {
    // Valida que el input tenga contenido (trim elimina espacios en blanco)
    if (titulo.trim()) {
      // Crea un nuevo array con las tareas existentes más la nueva tarea
      // La nueva tarea comienza con estado no completada (false)
      const newTodos = [
        ...todos,
        {
          id: Date.now().toString(),
          titulo: titulo,
          completed: false,
        },
      ];

      // Actualiza el estado local de React
      setTodos(newTodos);

      // Persiste las tareas actualizadas en el almacenamiento local del dispositivo
      await storage.set('todos', newTodos);

      // Limpia el input para que el usuario pueda agregar otra tarea
      setText('');
    }
  };

  /**
   * Elimina una tarea de la lista
   * @param id - Identificador único de la tarea a eliminar
   */
  const deleteTodo = async (id: string) => {
    // Filtra el array manteniendo solo las tareas cuyo id no coincide con el indicado
    const newTodos = todos.filter((todo) => todo.id !== id);

    setTodos(newTodos);
    await storage.set('todos', newTodos);
  };

  /**
   * Hook que se ejecuta una sola vez cuando el componente se monta
   * Se usa para cargar las tareas guardadas del almacenamiento local
   */
  React.useEffect(() => {
    // Función asincrónica para cargar las tareas guardadas
    const loadTodos = async () => {
      // Obtiene las tareas guardadas del almacenamiento local del dispositivo
      const savedTodos = await storage.get<Todo[]>('todos');

      // Si existen tareas guardadas, las carga en el estado
      if (savedTodos) {
        setTodos(savedTodos);
      }
    };

    // Ejecuta la función para cargar las tareas
    loadTodos();
  }, []); // Array vacío indica que solo se ejecute al montar el componente
  return (
    <Screen>
      {/* ===== TÍTULO PRINCIPAL ===== */}
      <Text style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 20 }}>
        TodoList
      </Text>

      {/* ===== SECCIÓN DE ENTRADA DE NUEVA TAREA ===== */}
      {/* Input donde el usuario escribe el texto de la nueva tarea */}
      <TextInput
        placeholder="Escribí una tarea"
        value={titulo} // Valor controlado vinculado al estado
        onChangeText={setText} // Actualiza el estado mientras el usuario escribe
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          borderRadius: 8,
          padding: 10,
          marginTop: 10,
        }}
      />

      {/* Botón para ejecutar la función de agregar tarea */}
      <TouchableOpacity onPress={addTodo} style={styles.button}>
        <Text style={{ color: 'white', fontWeight: 'bold' }}>Agregar</Text>
      </TouchableOpacity>

      {/* ===== SECCIÓN DE LISTA DE TAREAS ===== */}
      {/* Componente FlatList para renderizar la lista de tareas de forma eficiente */}
      <FlatList
        data={todos} // Array de tareas a mostrar
        keyExtractor={(item) => item.id} // Usa el ID único de cada tarea como clave (más eficiente que índices)
        renderItem={({ item }) => (
          // Contenedor de cada item de la lista (nota: se usa item.id en lugar de index para identificar tareas)
          <View
            style={{
              flexDirection: 'row', // Distribuye elementos horizontalmente
              justifyContent: 'space-between', // Separa elementos a los extremos
              alignItems: 'center', // Alinea verticalmente al centro
              marginVertical: 5, // Espacio vertical entre items
            }}
          >
            {/* 
              Texto de la tarea (clickeable)
              - Click marca/desmarca como completada
              - Si está completada: muestra tachada
              - Si no está completada: texto normal
            */}
            <Text
              onPress={() => toggleTodo(item.id)} // Al tocar, invierte estado de completada usando el ID único
              style={{
                textDecorationLine: item.completed ? 'line-through' : 'none', // Aplica tachado si está completada
              }}
            >
              {item.titulo}
            </Text>

            {/* Botón de eliminar tarea (símbolo ✕ en rojo) */}
            <Text onPress={() => deleteTodo(item.id)} style={{ color: 'red', fontWeight: 'bold' }}>
              ✕
            </Text>
          </View>
        )}
      />
    </Screen>
  );
}

/**
 * ============================================
 * ESTILOS DE LA APLICACIÓN
 * ============================================
 * Definición de estilos usando StyleSheet de React Native
 */
const styles = StyleSheet.create({
  /**
   * Estilos del botón "Agregar"
   * Propiedades:
   * - Fondo verde distintivo
   * - Bordes redondeados para mejor UX
   * - Centrado de contenido
   */
  button: {
    backgroundColor: '#4CAF50', // Color verde del botón
    padding: 10, // Espaciado interno (relleno)
    borderRadius: 10, // Bordes redondeados
    alignItems: 'center', // Centra el contenido horizontalmente
    marginTop: 10, // Espacio desde arriba
  },
});
