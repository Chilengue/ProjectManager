import React, { useState, useRef, useEffect } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Progress from 'react-native-progress';

const { width, height } = Dimensions.get('window');

// Interface para tipos
interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  dueDate: string;
  dueTime?: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  subtasks?: SubTask[];
}

interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

interface Project {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  progress: number;
  phases: Phase[];
}

interface Phase {
  id: string;
  name: string;
  description?: string;
  tasks: Task[];
  deadline: string;
  progress: number;
}

interface Reminder {
  id: string;
  title: string;
  time: string;
  date: string;
  repeat: 'daily' | 'weekly' | 'monthly' | 'none';
  enabled: boolean;
}

const TaskManager = () => {
  // Estados
  const [currentScreen, setCurrentScreen] = useState<'main' | 'projects' | 'reminders' | 'daily'>('main');
  const [tasks, setTasks] = useState<Task[]>([
    { 
      id: '1', 
      title: 'Reunião com equipe', 
      description: 'Discutir novos projetos', 
      completed: false, 
      dueDate: '2024-01-15', 
      dueTime: '09:00', 
      priority: 'high', 
      category: 'Trabalho',
      subtasks: [
        { id: 'st1', title: 'Preparar apresentação', completed: true },
        { id: 'st2', title: 'Convidar participantes', completed: false },
        { id: 'st3', title: 'Reservar sala', completed: true }
      ]
    },
    { 
      id: '2', 
      title: 'Compras supermercado', 
      description: 'Lista da semana', 
      completed: true, 
      dueDate: '2024-01-14', 
      dueTime: '16:00', 
      priority: 'medium', 
      category: 'Pessoal',
      subtasks: [
        { id: 'st4', title: 'Frutas e verduras', completed: true },
        { id: 'st5', title: 'Produtos de limpeza', completed: true }
      ]
    },
    { 
      id: '3', 
      title: 'Estudar React Native', 
      description: 'Aprender animações', 
      completed: false, 
      dueDate: '2024-01-20', 
      dueTime: '19:00', 
      priority: 'medium', 
      category: 'Estudo',
      subtasks: [
        { id: 'st6', title: 'Assistir vídeo aulas', completed: false },
        { id: 'st7', title: 'Praticar exercícios', completed: false },
        { id: 'st8', title: 'Criar projeto teste', completed: false }
      ]
    },
  ]);
  const [projects, setProjects] = useState<Project[]>([
    { 
      id: '1', 
      name: 'App de Tarefas', 
      description: 'Desenvolver aplicativo de gerenciamento', 
      startDate: '2024-01-01', 
      endDate: '2024-02-01', 
      progress: 65,
      phases: [
        { 
          id: 'p1', 
          name: 'Planejamento', 
          description: 'Definir requisitos e escopo',
          tasks: [], 
          deadline: '2024-01-10', 
          progress: 80 
        },
        { 
          id: 'p2', 
          name: 'Desenvolvimento', 
          description: 'Implementar funcionalidades',
          tasks: [], 
          deadline: '2024-01-25', 
          progress: 60 
        },
        { 
          id: 'p3', 
          name: 'Testes', 
          description: 'Garantir qualidade do produto',
          tasks: [], 
          deadline: '2024-02-01', 
          progress: 30 
        },
      ]
    },
  ]);
  const [reminders, setReminders] = useState<Reminder[]>([
    { id: '1', title: 'Revisão diária', time: '09:00', date: '2024-01-15', repeat: 'daily', enabled: true },
    { id: '2', title: 'Relatório semanal', time: '15:00', date: '2024-01-19', repeat: 'weekly', enabled: true },
  ]);
  
  // Estados para modais e formulários
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddProject, setShowAddProject] = useState(false);
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [showAddPhase, setShowAddPhase] = useState(false);
  const [showAddSubtask, setShowAddSubtask] = useState<string | null>(null);
  
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [editingPhase, setEditingPhase] = useState<{projectId: string, phase: Phase} | null>(null);
  
  const [newTask, setNewTask] = useState({ 
    title: '', 
    description: '', 
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '09:00',
    priority: 'medium' as const, 
    category: '' 
  });
  
  const [newProject, setNewProject] = useState({ 
    name: '', 
    description: '', 
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    phases: [] as Phase[]
  });
  
  const [newReminder, setNewReminder] = useState({ 
    title: '', 
    time: '09:00', 
    date: new Date().toISOString().split('T')[0], 
    repeat: 'daily' as const 
  });

  const [newPhase, setNewPhase] = useState({
    name: '',
    description: '',
    deadline: ''
  });

  const [newSubtask, setNewSubtask] = useState('');

  // Estados para seletores de data/hora
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pickerType, setPickerType] = useState<'taskDate' | 'taskTime' | 'projectStart' | 'projectEnd' | 'reminderDate' | 'reminderTime' | 'phaseDeadline' | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());

  // Estado para tarefas diárias
  const [dailyTasks, setDailyTasks] = useState({
    morning: [] as Task[],
    afternoon: [] as Task[],
    evening: [] as Task[]
  });

  // Estado para gráficos
  const [selectedProjectForChart, setSelectedProjectForChart] = useState<string | null>(null);

  // Animação
  const mainScreenAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(mainScreenAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    // Organizar tarefas por período do dia
    const morningTasks = tasks.filter(task => 
      !task.completed && task.dueTime && parseInt(task.dueTime.split(':')[0]) >= 6 && parseInt(task.dueTime.split(':')[0]) < 12
    );
    const afternoonTasks = tasks.filter(task => 
      !task.completed && task.dueTime && parseInt(task.dueTime.split(':')[0]) >= 12 && parseInt(task.dueTime.split(':')[0]) < 18
    );
    const eveningTasks = tasks.filter(task => 
      !task.completed && task.dueTime && parseInt(task.dueTime.split(':')[0]) >= 18
    );

    setDailyTasks({
      morning: morningTasks,
      afternoon: afternoonTasks,
      evening: eveningTasks
    });
  }, [tasks]);

  // Função para calcular progresso de uma fase baseado nas tarefas
  const calculatePhaseProgress = (tasks: Task[]) => {
    if (tasks.length === 0) return 0;
    
    // Calcular progresso considerando subtarefas
    const totalTasksProgress = tasks.reduce((sum, task) => {
      const subtasks = task.subtasks || [];
      if (subtasks.length === 0) {
        return sum + (task.completed ? 100 : 0);
      }
      
      const completedSubtasks = subtasks.filter(st => st.completed).length;
      const taskProgress = (completedSubtasks / subtasks.length) * 100;
      return sum + taskProgress;
    }, 0);
    
    return Math.round(totalTasksProgress / tasks.length);
  };

  // Função para calcular progresso total do projeto
  const calculateProjectProgress = (phases: Phase[]) => {
    if (phases.length === 0) return 0;
    const totalProgress = phases.reduce((sum, phase) => sum + phase.progress, 0);
    return Math.round(totalProgress / phases.length);
  };

  // Função para calcular progresso de uma tarefa com subtarefas
  const calculateTaskProgress = (task: Task) => {
    if (!task.subtasks || task.subtasks.length === 0) {
      return task.completed ? 100 : 0;
    }
    
    const completedSubtasks = task.subtasks.filter(st => st.completed).length;
    return Math.round((completedSubtasks / task.subtasks.length) * 100);
  };

  // Funções para tarefas
  const addTask = () => {
    if (!newTask.title.trim()) {
      Alert.alert('Erro', 'Digite um título para a tarefa');
      return;
    }
    
    const task: Task = {
      id: Date.now().toString(),
      title: newTask.title,
      description: newTask.description,
      completed: false,
      dueDate: newTask.dueDate,
      dueTime: newTask.dueTime,
      priority: newTask.priority,
      category: newTask.category || 'Geral',
      subtasks: []
    };
    
    setTasks([...tasks, task]);
    setNewTask({ 
      title: '', 
      description: '', 
      dueDate: new Date().toISOString().split('T')[0],
      dueTime: '09:00',
      priority: 'medium', 
      category: '' 
    });
    setShowAddTask(false);
    Alert.alert('Sucesso', 'Tarefa adicionada!');
  };

  const editTask = () => {
    if (!editingTask || !newTask.title.trim()) {
      Alert.alert('Erro', 'Digite um título para a tarefa');
      return;
    }
    
    const updatedTasks = tasks.map(task => 
      task.id === editingTask.id ? {
        ...task,
        title: newTask.title,
        description: newTask.description,
        dueDate: newTask.dueDate,
        dueTime: newTask.dueTime,
        priority: newTask.priority,
        category: newTask.category
      } : task
    );
    
    setTasks(updatedTasks);
    
    // Atualizar tarefas nos projetos
    const updatedProjects = projects.map(project => {
      const updatedPhases = project.phases.map(phase => {
        const updatedTasks = phase.tasks.map(task => 
          task.id === editingTask.id ? {
            ...task,
            title: newTask.title,
            description: newTask.description,
            dueDate: newTask.dueDate,
            dueTime: newTask.dueTime,
            priority: newTask.priority,
            category: newTask.category
          } : task
        );
        return {
          ...phase,
          tasks: updatedTasks,
          progress: calculatePhaseProgress(updatedTasks)
        };
      });
      
      return {
        ...project,
        phases: updatedPhases,
        progress: calculateProjectProgress(updatedPhases)
      };
    });
    
    setProjects(updatedProjects);
    
    setEditingTask(null);
    setNewTask({ 
      title: '', 
      description: '', 
      dueDate: new Date().toISOString().split('T')[0],
      dueTime: '09:00',
      priority: 'medium', 
      category: '' 
    });
    setShowAddTask(false);
    Alert.alert('Sucesso', 'Tarefa atualizada!');
  };

  const toggleTaskCompletion = (id: string) => {
    const updatedTasks = tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    
    setTasks(updatedTasks);
    
    // Atualizar progresso dos projetos
    const updatedProjects = projects.map(project => {
      const updatedPhases = project.phases.map(phase => {
        const updatedPhaseTasks = phase.tasks.map(task => 
          task.id === id ? { ...task, completed: !task.completed } : task
        );
        
        return {
          ...phase,
          tasks: updatedPhaseTasks,
          progress: calculatePhaseProgress(updatedPhaseTasks)
        };
      });
      
      return {
        ...project,
        phases: updatedPhases,
        progress: calculateProjectProgress(updatedPhases)
      };
    });
    
    setProjects(updatedProjects);
  };

  const toggleSubtaskCompletion = (taskId: string, subtaskId: string) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId && task.subtasks) {
        const updatedSubtasks = task.subtasks.map(subtask =>
          subtask.id === subtaskId ? { ...subtask, completed: !subtask.completed } : subtask
        );
        
        // Verificar se todas as subtarefas estão completas
        const allSubtasksCompleted = updatedSubtasks.every(st => st.completed);
        
        return {
          ...task,
          subtasks: updatedSubtasks,
          completed: allSubtasksCompleted
        };
      }
      return task;
    });
    
    setTasks(updatedTasks);
    
    // Atualizar progresso dos projetos
    const updatedProjects = projects.map(project => {
      const updatedPhases = project.phases.map(phase => {
        const updatedPhaseTasks = phase.tasks.map(task => {
          if (task.id === taskId && task.subtasks) {
            const updatedSubtasks = task.subtasks.map(subtask =>
              subtask.id === subtaskId ? { ...subtask, completed: !subtask.completed } : subtask
            );
            
            const allSubtasksCompleted = updatedSubtasks.every(st => st.completed);
            
            return {
              ...task,
              subtasks: updatedSubtasks,
              completed: allSubtasksCompleted
            };
          }
          return task;
        });
        
        return {
          ...phase,
          tasks: updatedPhaseTasks,
          progress: calculatePhaseProgress(updatedPhaseTasks)
        };
      });
      
      return {
        ...project,
        phases: updatedPhases,
        progress: calculateProjectProgress(updatedPhases)
      };
    });
    
    setProjects(updatedProjects);
  };

  const addSubtask = (taskId: string) => {
    if (!newSubtask.trim()) {
      Alert.alert('Erro', 'Digite um título para a subtarefa');
      return;
    }
    
    const subtask: SubTask = {
      id: Date.now().toString(),
      title: newSubtask,
      completed: false
    };
    
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        const currentSubtasks = task.subtasks || [];
        return {
          ...task,
          subtasks: [...currentSubtasks, subtask]
        };
      }
      return task;
    });
    
    setTasks(updatedTasks);
    
    // Atualizar subtarefas nos projetos
    const updatedProjects = projects.map(project => {
      const updatedPhases = project.phases.map(phase => {
        const updatedPhaseTasks = phase.tasks.map(task => {
          if (task.id === taskId) {
            const currentSubtasks = task.subtasks || [];
            return {
              ...task,
              subtasks: [...currentSubtasks, subtask]
            };
          }
          return task;
        });
        
        return {
          ...phase,
          tasks: updatedPhaseTasks,
          progress: calculatePhaseProgress(updatedPhaseTasks)
        };
      });
      
      return {
        ...project,
        phases: updatedPhases,
        progress: calculateProjectProgress(updatedPhases)
      };
    });
    
    setProjects(updatedProjects);
    
    setNewSubtask('');
    setShowAddSubtask(null);
    Alert.alert('Sucesso', 'Subtarefa adicionada!');
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
    
    // Remover tarefa dos projetos
    const updatedProjects = projects.map(project => {
      const updatedPhases = project.phases.map(phase => {
        const filteredTasks = phase.tasks.filter(task => task.id !== id);
        return {
          ...phase,
          tasks: filteredTasks,
          progress: calculatePhaseProgress(filteredTasks)
        };
      });
      
      return {
        ...project,
        phases: updatedPhases,
        progress: calculateProjectProgress(updatedPhases)
      };
    });
    
    setProjects(updatedProjects);
    Alert.alert('Sucesso', 'Tarefa removida!');
  };

  const deleteSubtask = (taskId: string, subtaskId: string) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId && task.subtasks) {
        const filteredSubtasks = task.subtasks.filter(st => st.id !== subtaskId);
        return {
          ...task,
          subtasks: filteredSubtasks
        };
      }
      return task;
    });
    
    setTasks(updatedTasks);
    
    // Atualizar projetos
    const updatedProjects = projects.map(project => {
      const updatedPhases = project.phases.map(phase => {
        const updatedPhaseTasks = phase.tasks.map(task => {
          if (task.id === taskId && task.subtasks) {
            const filteredSubtasks = task.subtasks.filter(st => st.id !== subtaskId);
            return {
              ...task,
              subtasks: filteredSubtasks
            };
          }
          return task;
        });
        
        return {
          ...phase,
          tasks: updatedPhaseTasks,
          progress: calculatePhaseProgress(updatedPhaseTasks)
        };
      });
      
      return {
        ...project,
        phases: updatedPhases,
        progress: calculateProjectProgress(updatedPhases)
      };
    });
    
    setProjects(updatedProjects);
    Alert.alert('Sucesso', 'Subtarefa removida!');
  };

  const openEditTaskModal = (task: Task) => {
    setEditingTask(task);
    setNewTask({
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      dueTime: task.dueTime || '09:00',
      priority: task.priority,
      category: task.category
    });
    setShowAddTask(true);
  };

  // Funções para projetos e fases
  const addProject = () => {
    if (!newProject.name.trim()) {
      Alert.alert('Erro', 'Digite um nome para o projeto');
      return;
    }
    
    if (new Date(newProject.startDate) > new Date(newProject.endDate)) {
      Alert.alert('Erro', 'A data de início deve ser anterior à data de término');
      return;
    }
    
    const project: Project = {
      id: Date.now().toString(),
      name: newProject.name,
      description: newProject.description,
      startDate: newProject.startDate,
      endDate: newProject.endDate,
      progress: 0,
      phases: [],
    };
    
    setProjects([...projects, project]);
    setNewProject({ 
      name: '', 
      description: '', 
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      phases: []
    });
    setShowAddProject(false);
    Alert.alert('Sucesso', 'Projeto criado!');
  };

  const editProject = () => {
    if (!editingProject || !newProject.name.trim()) {
      Alert.alert('Erro', 'Digite um nome para o projeto');
      return;
    }
    
    if (new Date(newProject.startDate) > new Date(newProject.endDate)) {
      Alert.alert('Erro', 'A data de início deve ser anterior à data de término');
      return;
    }
    
    const updatedProjects = projects.map(project => 
      project.id === editingProject.id ? {
        ...project,
        name: newProject.name,
        description: newProject.description,
        startDate: newProject.startDate,
        endDate: newProject.endDate,
      } : project
    );
    
    setProjects(updatedProjects);
    setEditingProject(null);
    setNewProject({ 
      name: '', 
      description: '', 
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      phases: []
    });
    setShowAddProject(false);
    Alert.alert('Sucesso', 'Projeto atualizado!');
  };

  const deleteProject = (id: string) => {
    setProjects(projects.filter(project => project.id !== id));
    Alert.alert('Sucesso', 'Projeto removido!');
  };

  const openEditProjectModal = (project: Project) => {
    setEditingProject(project);
    setNewProject({
      name: project.name,
      description: project.description,
      startDate: project.startDate,
      endDate: project.endDate,
      phases: project.phases
    });
    setShowAddProject(true);
  };

  // Funções para fases (Agile)
  const addPhase = (projectId: string) => {
    if (!newPhase.name.trim()) {
      Alert.alert('Erro', 'Digite um nome para a fase');
      return;
    }
    
    const phase: Phase = {
      id: Date.now().toString(),
      name: newPhase.name,
      description: newPhase.description,
      tasks: [],
      deadline: newPhase.deadline || '',
      progress: 0
    };
    
    const updatedProjects = projects.map(project => {
      if (project.id === projectId) {
        const updatedPhases = [...project.phases, phase];
        return {
          ...project,
          phases: updatedPhases,
          progress: calculateProjectProgress(updatedPhases)
        };
      }
      return project;
    });
    
    setProjects(updatedProjects);
    setNewPhase({
      name: '',
      description: '',
      deadline: ''
    });
    setShowAddPhase(false);
    Alert.alert('Sucesso', 'Fase adicionada ao projeto!');
  };

  const editPhase = (projectId: string, phaseId: string) => {
    if (!editingPhase || !newPhase.name.trim()) {
      Alert.alert('Erro', 'Digite um nome para a fase');
      return;
    }
    
    const updatedProjects = projects.map(project => {
      if (project.id === projectId) {
        const updatedPhases = project.phases.map(phase =>
          phase.id === phaseId ? {
            ...phase,
            name: newPhase.name,
            description: newPhase.description,
            deadline: newPhase.deadline
          } : phase
        );
        
        return {
          ...project,
          phases: updatedPhases
        };
      }
      return project;
    });
    
    setProjects(updatedProjects);
    setEditingPhase(null);
    setNewPhase({
      name: '',
      description: '',
      deadline: ''
    });
    setShowAddPhase(false);
    Alert.alert('Sucesso', 'Fase atualizada!');
  };

  const deletePhase = (projectId: string, phaseId: string) => {
    const updatedProjects = projects.map(project => {
      if (project.id === projectId) {
        const filteredPhases = project.phases.filter(phase => phase.id !== phaseId);
        return {
          ...project,
          phases: filteredPhases,
          progress: calculateProjectProgress(filteredPhases)
        };
      }
      return project;
    });
    
    setProjects(updatedProjects);
    Alert.alert('Sucesso', 'Fase removida!');
  };

  const openEditPhaseModal = (projectId: string, phase: Phase) => {
    setEditingPhase({ projectId, phase });
    setNewPhase({
      name: phase.name,
      description: phase.description || '',
      deadline: phase.deadline
    });
    setShowAddPhase(true);
  };

  const addTaskToProjectPhase = (projectId: string, phaseId: string) => {
    Alert.prompt(
      'Adicionar Tarefa à Fase',
      'Digite o nome da tarefa:',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Adicionar',
          onPress: (taskTitle) => {
            if (taskTitle) {
              const task: Task = {
                id: Date.now().toString(),
                title: taskTitle,
                description: '',
                completed: false,
                dueDate: new Date().toISOString().split('T')[0],
                priority: 'medium',
                category: 'Projeto',
                subtasks: []
              };
              
              const updatedProjects = projects.map(project => {
                if (project.id === projectId) {
                  const updatedPhases = project.phases.map(phase => {
                    if (phase.id === phaseId) {
                      const newTasks = [...phase.tasks, task];
                      return { 
                        ...phase, 
                        tasks: newTasks,
                        progress: calculatePhaseProgress(newTasks)
                      };
                    }
                    return phase;
                  });
                  
                  return { 
                    ...project, 
                    phases: updatedPhases,
                    progress: calculateProjectProgress(updatedPhases)
                  };
                }
                return project;
              });
              
              setProjects(updatedProjects);
              setTasks([...tasks, task]);
            }
          }
        }
      ]
    );
  };

  // Funções para lembretes
  const addReminder = () => {
    if (!newReminder.title.trim()) {
      Alert.alert('Erro', 'Digite um título para o lembrete');
      return;
    }
    
    const reminder: Reminder = {
      id: Date.now().toString(),
      title: newReminder.title,
      time: newReminder.time,
      date: newReminder.date,
      repeat: newReminder.repeat,
      enabled: true,
    };
    
    setReminders([...reminders, reminder]);
    setNewReminder({ 
      title: '', 
      time: '09:00', 
      date: new Date().toISOString().split('T')[0], 
      repeat: 'daily' 
    });
    setShowAddReminder(false);
    Alert.alert('Sucesso', 'Lembrete adicionado!');
  };

  const editReminder = () => {
    if (!editingReminder || !newReminder.title.trim()) {
      Alert.alert('Erro', 'Digite um título para o lembrete');
      return;
    }
    
    const updatedReminders = reminders.map(reminder => 
      reminder.id === editingReminder.id ? {
        ...reminder,
        title: newReminder.title,
        time: newReminder.time,
        date: newReminder.date,
        repeat: newReminder.repeat
      } : reminder
    );
    
    setReminders(updatedReminders);
    setEditingReminder(null);
    setNewReminder({ 
      title: '', 
      time: '09:00', 
      date: new Date().toISOString().split('T')[0], 
      repeat: 'daily' 
    });
    setShowAddReminder(false);
    Alert.alert('Sucesso', 'Lembrete atualizado!');
  };

  const toggleReminder = (id: string) => {
    setReminders(reminders.map(reminder => 
      reminder.id === id ? { ...reminder, enabled: !reminder.enabled } : reminder
    ));
  };

  const deleteReminder = (id: string) => {
    setReminders(reminders.filter(reminder => reminder.id !== id));
    Alert.alert('Sucesso', 'Lembrete removido!');
  };

  const openEditReminderModal = (reminder: Reminder) => {
    setEditingReminder(reminder);
    setNewReminder({
      title: reminder.title,
      time: reminder.time,
      date: reminder.date,
      repeat: reminder.repeat
    });
    setShowAddReminder(true);
  };

  // Funções para seletores de data/hora
  const showDateTimePicker = (type: typeof pickerType) => {
    setPickerType(type);
    if (type?.includes('Date')) {
      setShowDatePicker(true);
    } else if (type?.includes('Time')) {
      setShowTimePicker(true);
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    
    if (selectedDate) {
      const dateString = selectedDate.toISOString().split('T')[0];
      
      switch (pickerType) {
        case 'taskDate':
          setNewTask({ ...newTask, dueDate: dateString });
          break;
        case 'projectStart':
          setNewProject({ ...newProject, startDate: dateString });
          break;
        case 'projectEnd':
          setNewProject({ ...newProject, endDate: dateString });
          break;
        case 'reminderDate':
          setNewReminder({ ...newReminder, date: dateString });
          break;
        case 'phaseDeadline':
          setNewPhase({ ...newPhase, deadline: dateString });
          break;
      }
    }
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    
    if (selectedTime) {
      const timeString = selectedTime.toTimeString().split(' ')[0].substring(0, 5);
      
      switch (pickerType) {
        case 'taskTime':
          setNewTask({ ...newTask, dueTime: timeString });
          break;
        case 'reminderTime':
          setNewReminder({ ...newReminder, time: timeString });
          break;
      }
    }
  };

  // Função auxiliar para estilos de prioridade
  const getPriorityStyle = (priority: 'low' | 'medium' | 'high') => {
    const priorityStyles = {
      low: styles.priorityLow,
      medium: styles.priorityMedium,
      high: styles.priorityHigh,
    };
    return priorityStyles[priority];
  };

  // Função para calcular dias restantes
  const calculateDaysLeft = (endDate: string) => {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  // Função para calcular progresso do tempo
  const calculateTimeProgress = (startDate: string, endDate: string) => {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();
    const now = new Date().getTime();
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    const totalDuration = end - start;
    const elapsed = now - start;
    return Math.min(100, Math.round((elapsed / totalDuration) * 100));
  };

  // Componente de gráfico circular simplificado
  const CircularProgressChart = ({ progress, size = 80, strokeWidth = 8 }) => {
    return (
      <View style={styles.circularChartContainer}>
        <Progress.Circle 
          size={size}
          progress={progress / 100}
          thickness={strokeWidth}
          color="#3B82F6"
          unfilledColor="#E5E7EB"
          borderWidth={0}
          showsText={true}
          formatText={() => `${progress}%`}
          textStyle={styles.circularChartText}
        />
      </View>
    );
  };

  // Função para obter saudação baseada na hora
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia! 🌅 Vamos começar o dia com energia!';
    if (hour < 18) return 'Boa tarde! ☀️ Continue focado!';
    return 'Boa noite! 🌙 Hora de revisar o dia!';
  };

  // Função para obter frase motivacional
  const getMotivationalQuote = () => {
    const quotes = [
      "O progresso começa com um passo de cada vez! 🚀",
      "Organize-se e conquiste mais hoje! 💪",
      "Cada tarefa concluída é uma vitória! 🎯",
      "Foco no que importa! ✨",
      "O sucesso é a soma de pequenos esforços repetidos! ⭐"
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
  };

  // Modal de detalhes do projeto com gráficos
  const ProjectDetailsModal = ({ project, visible, onClose }) => {
    if (!project) return null;
    
    const timeProgress = calculateTimeProgress(project.startDate, project.endDate);
    const daysLeft = calculateDaysLeft(project.endDate);
    
    return (
      <Modal
        visible={visible}
        animationType="slide"
        transparent={true}
        onRequestClose={onClose}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalContent, { maxHeight: height * 0.9 }]}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Detalhes do Projeto</Text>
                  <TouchableOpacity onPress={onClose}>
                    <Ionicons name="close" size={24} color="#6B7280" />
                  </TouchableOpacity>
                </View>
                
                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  <View style={styles.projectHeaderModal}>
                    <View>
                      <Text style={styles.projectNameModal}>{project.name}</Text>
                      <Text style={styles.projectDescriptionModal}>{project.description}</Text>
                    </View>
                  </View>
                  
                  {/* Progresso Geral */}
                  <View style={styles.chartSection}>
                    <Text style={styles.chartSectionTitle}>Progresso Geral</Text>
                    <View style={styles.progressCharts}>
                      <View style={styles.progressChartItem}>
                        <CircularProgressChart progress={project.progress} />
                        <Text style={styles.chartLabel}>Tarefas</Text>
                      </View>
                      <View style={styles.progressChartItem}>
                        <CircularProgressChart progress={timeProgress} />
                        <Text style={styles.chartLabel}>Tempo</Text>
                      </View>
                    </View>
                    
                    <View style={styles.progressStats}>
                      <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{daysLeft}</Text>
                        <Text style={styles.statLabel}>Dias restantes</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={styles.statNumber}>{project.phases.length}</Text>
                        <Text style={styles.statLabel}>Fases</Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={styles.statNumber}>
                          {project.phases.reduce((sum, phase) => sum + phase.tasks.length, 0)}
                        </Text>
                        <Text style={styles.statLabel}>Tarefas</Text>
                      </View>
                    </View>
                  </View>
                  
                  {/* Datas */}
                  <View style={styles.datesSection}>
                    <Text style={styles.datesTitle}>Período do Projeto</Text>
                    <View style={styles.datesGrid}>
                      <View style={styles.dateItem}>
                        <Text style={styles.dateLabel}>Início:</Text>
                        <Text style={styles.dateValue}>
                          {new Date(project.startDate).toLocaleDateString('pt-BR')}
                        </Text>
                      </View>
                      <View style={styles.dateItem}>
                        <Text style={styles.dateLabel}>Término:</Text>
                        <Text style={styles.dateValue}>
                          {new Date(project.endDate).toLocaleDateString('pt-BR')}
                        </Text>
                      </View>
                    </View>
                    
                    {/* Barra de progresso do tempo */}
                    <View style={styles.timeProgressContainer}>
                      <View style={styles.timeProgressHeader}>
                        <Text style={styles.timeProgressLabel}>Progresso do Tempo</Text>
                        <Text style={styles.timeProgressPercentage}>{timeProgress}%</Text>
                      </View>
                      <View style={styles.timeProgressBar}>
                        <View 
                          style={[
                            styles.timeProgressFill, 
                            { width: `${timeProgress}%` }
                          ]} 
                        />
                      </View>
                      <View style={styles.timeProgressDates}>
                        <Text style={styles.timeDate}>
                          {new Date(project.startDate).toLocaleDateString('pt-BR', { 
                            day: '2-digit', 
                            month: 'short' 
                          })}
                        </Text>
                        <Text style={styles.timeDate}>
                          {new Date(project.endDate).toLocaleDateString('pt-BR', { 
                            day: '2-digit', 
                            month: 'short' 
                          })}
                        </Text>
                      </View>
                    </View>
                  </View>
                  
                  {/* Fases detalhadas */}
                  <View style={styles.phasesDetails}>
                    <Text style={styles.phasesDetailsTitle}>Fases do Projeto</Text>
                    {project.phases.map(phase => (
                      <View key={phase.id} style={styles.phaseDetailCard}>
                        <View style={styles.phaseDetailHeader}>
                          <View>
                            <Text style={styles.phaseDetailName}>{phase.name}</Text>
                            {phase.description && (
                              <Text style={styles.phaseDescription}>{phase.description}</Text>
                            )}
                          </View>
                          <View style={styles.phaseProgressBadge}>
                            <Text style={styles.phaseProgressText}>{phase.progress}%</Text>
                          </View>
                        </View>
                        {phase.deadline && (
                          <Text style={styles.phaseDeadlineDetail}>
                            Prazo: {new Date(phase.deadline).toLocaleDateString('pt-BR')}
                          </Text>
                        )}
                        <Text style={styles.phaseTasksCount}>
                          Tarefas: {phase.tasks.filter(t => t.completed).length}/{phase.tasks.length}
                        </Text>
                        <View style={styles.phaseProgressBar}>
                          <View style={[styles.phaseProgressFill, { width: `${phase.progress}%` }]} />
                        </View>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.mainContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Animated.View 
        style={[
          styles.animatedContainer,
          {
            opacity: mainScreenAnim,
            transform: [
              {
                translateY: mainScreenAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [50, 0],
                }),
              },
            ],
          },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>TASK Manager</Text>
            <Text style={styles.headerSubtitle}>Sua produtividade em um só lugar</Text>
          </View>
          <TouchableOpacity style={styles.profileButton}>
            <Ionicons name="person-circle" size={32} color="#3B82F6" />
          </TouchableOpacity>
        </View>

        {/* Saudação motivacional */}
        {currentScreen === 'main' && (
          <View style={styles.greetingContainer}>
            <Text style={styles.greetingText}>{getGreeting()}</Text>
            <Text style={styles.motivationalText}>{getMotivationalQuote()}</Text>
          </View>
        )}

        {/* Estatísticas */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{tasks.filter(t => !t.completed).length}</Text>
            <Text style={styles.statLabel}>Pendentes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{tasks.filter(t => t.completed).length}</Text>
            <Text style={styles.statLabel}>Concluídas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{projects.length}</Text>
            <Text style={styles.statLabel}>Projetos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{reminders.filter(r => r.enabled).length}</Text>
            <Text style={styles.statLabel}>Lembretes</Text>
          </View>
        </View>

        {/* Navegação */}
        <View style={styles.navigation}>
          <TouchableOpacity 
            style={[styles.navButton, currentScreen === 'main' && styles.activeNavButton]}
            onPress={() => setCurrentScreen('main')}
          >
            <Ionicons name="home" size={24} color={currentScreen === 'main' ? '#FFFFFF' : '#3B82F6'} />
            <Text style={[styles.navText, currentScreen === 'main' && styles.activeNavText]}>Início</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.navButton, currentScreen === 'daily' && styles.activeNavButton]}
            onPress={() => setCurrentScreen('daily')}
          >
            <Ionicons name="calendar" size={24} color={currentScreen === 'daily' ? '#FFFFFF' : '#3B82F6'} />
            <Text style={[styles.navText, currentScreen === 'daily' && styles.activeNavText]}>Diário</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.navButton, currentScreen === 'projects' && styles.activeNavButton]}
            onPress={() => setCurrentScreen('projects')}
          >
            <Ionicons name="folder" size={24} color={currentScreen === 'projects' ? '#FFFFFF' : '#3B82F6'} />
            <Text style={[styles.navText, currentScreen === 'projects' && styles.activeNavText]}>Projetos</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.navButton, currentScreen === 'reminders' && styles.activeNavButton]}
            onPress={() => setCurrentScreen('reminders')}
          >
            <Ionicons name="notifications" size={24} color={currentScreen === 'reminders' ? '#FFFFFF' : '#3B82F6'} />
            <Text style={[styles.navText, currentScreen === 'reminders' && styles.activeNavText]}>Lembretes</Text>
          </TouchableOpacity>
        </View>

        {/* Conteúdo da tela */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {currentScreen === 'main' && (
            <>
              {/* Tarefas do dia */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Tarefas de Hoje</Text>
                  <TouchableOpacity 
                    style={styles.addButton}
                    onPress={() => {
                      setEditingTask(null);
                      setShowAddTask(true);
                    }}
                  >
                    <Ionicons name="add" size={20} color="#FFFFFF" />
                    <Text style={styles.addButtonText}>Nova</Text>
                  </TouchableOpacity>
                </View>
                
                {tasks
                  .filter(task => !task.completed)
                  .slice(0, 5)
                  .map(task => {
                    const taskProgress = calculateTaskProgress(task);
                    
                    return (
                      <TouchableOpacity 
                        key={task.id} 
                        style={styles.taskItem}
                        onPress={() => toggleTaskCompletion(task.id)}
                        onLongPress={() => {
                          Alert.alert(
                            'Opções da Tarefa',
                            'O que deseja fazer?',
                            [
                              { text: 'Cancelar', style: 'cancel' },
                              { text: 'Editar', onPress: () => openEditTaskModal(task) },
                              { text: 'Adicionar Subtarefa', onPress: () => setShowAddSubtask(task.id) },
                              { text: 'Remover', onPress: () => deleteTask(task.id), style: 'destructive' }
                            ]
                          );
                        }}
                      >
                        <View style={styles.taskLeft}>
                          <TouchableOpacity 
                            style={[styles.checkbox, task.completed && styles.checkboxCompleted]}
                            onPress={() => toggleTaskCompletion(task.id)}
                          >
                            {task.completed && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                          </TouchableOpacity>
                          <View style={styles.taskInfo}>
                            <Text style={[styles.taskTitle, task.completed && styles.taskCompleted]}>
                              {task.title}
                            </Text>
                            <View style={styles.taskDetails}>
                              <Text style={styles.taskDescription} numberOfLines={1}>
                                {task.description}
                              </Text>
                              {task.dueTime && (
                                <Text style={styles.taskTime}>
                                  <Ionicons name="time" size={12} color="#6B7280" /> {task.dueTime}
                                </Text>
                              )}
                            </View>
                            {task.subtasks && task.subtasks.length > 0 && (
                              <View style={styles.subtasksInfo}>
                                <Text style={styles.subtasksText}>
                                  {task.subtasks.filter(st => st.completed).length}/{task.subtasks.length} subtarefas
                                </Text>
                                <View style={styles.miniProgressBar}>
                                  <View style={[styles.miniProgressFill, { width: `${taskProgress}%` }]} />
                                </View>
                              </View>
                            )}
                          </View>
                        </View>
                        <View style={[styles.priorityBadge, getPriorityStyle(task.priority)]}>
                          <Text style={styles.priorityText}>
                            {task.priority === 'high' ? 'Alta' : 
                             task.priority === 'medium' ? 'Média' : 'Baixa'}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                
                {tasks.filter(t => !t.completed).length === 0 && (
                  <View style={styles.emptyState}>
                    <Ionicons name="checkmark-done-circle" size={48} color="#10B981" />
                    <Text style={styles.emptyText}>Todas as tarefas concluídas! 🎉</Text>
                    <TouchableOpacity 
                      style={styles.emptyButton}
                      onPress={() => {
                        setEditingTask(null);
                        setShowAddTask(true);
                      }}
                    >
                      <Text style={styles.emptyButtonText}>Adicionar Nova Tarefa</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* Próximos projetos com gráficos */}
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Meus Projetos</Text>
                  <TouchableOpacity 
                    style={styles.addButton}
                    onPress={() => {
                      setEditingProject(null);
                      setShowAddProject(true);
                    }}
                  >
                    <Ionicons name="add" size={20} color="#FFFFFF" />
                    <Text style={styles.addButtonText}>Novo</Text>
                  </TouchableOpacity>
                </View>
                
                {projects.slice(0, 2).map(project => {
                  const timeProgress = calculateTimeProgress(project.startDate, project.endDate);
                  const daysLeft = calculateDaysLeft(project.endDate);
                  
                  return (
                    <TouchableOpacity 
                      key={project.id} 
                      style={styles.projectCard}
                      onPress={() => setSelectedProjectForChart(project.id)}
                    >
                      <View style={styles.projectHeader}>
                        <View>
                          <Text style={styles.projectName}>{project.name}</Text>
                          <Text style={styles.projectProgressLabel}>Progresso</Text>
                        </View>
                        <CircularProgressChart progress={project.progress} size={50} strokeWidth={6} />
                      </View>
                      <Text style={styles.projectDescription} numberOfLines={2}>
                        {project.description}
                      </Text>
                      
                      {/* Fases do projeto */}
                      <View style={styles.projectPhases}>
                        <Text style={styles.phasesTitle}>Fases ({project.phases.length})</Text>
                        {project.phases.length > 0 ? (
                          project.phases.slice(0, 3).map((phase, index) => (
                            <View key={phase.id} style={styles.phaseMiniCard}>
                              <Text style={styles.phaseMiniName}>{phase.name}</Text>
                              <View style={styles.phaseMiniProgress}>
                                <View style={styles.phaseMiniBar}>
                                  <View style={[styles.phaseMiniFill, { width: `${phase.progress}%` }]} />
                                </View>
                                <Text style={styles.phaseMiniPercent}>{phase.progress}%</Text>
                              </View>
                            </View>
                          ))
                        ) : (
                          <Text style={styles.noPhasesText}>Nenhuma fase adicionada</Text>
                        )}
                      </View>
                      
                      <View style={styles.projectFooter}>
                        <View style={styles.projectDates}>
                          <Text style={styles.dateLabelSmall}>Início:</Text>
                          <Text style={styles.dateValueSmall}>
                            {new Date(project.startDate).toLocaleDateString('pt-BR', { 
                              day: '2-digit', 
                              month: 'short' 
                            })}
                          </Text>
                        </View>
                        
                        <View style={styles.daysLeftBadge}>
                          <Text style={styles.daysLeftText}>{daysLeft} dias</Text>
                        </View>
                        
                        <View style={styles.projectDates}>
                          <Text style={styles.dateLabelSmall}>Término:</Text>
                          <Text style={styles.dateValueSmall}>
                            {new Date(project.endDate).toLocaleDateString('pt-BR', { 
                              day: '2-digit', 
                              month: 'short' 
                            })}
                          </Text>
                        </View>
                      </View>
                      
                      {/* Barra de progresso do tempo */}
                      <View style={styles.timeProgressBarSmall}>
                        <View style={styles.timeProgressHeaderSmall}>
                          <Text style={styles.timeProgressLabelSmall}>Progresso do tempo:</Text>
                          <Text style={styles.timeProgressPercentageSmall}>{timeProgress}%</Text>
                        </View>
                        <View style={styles.timeProgressBarTrack}>
                          <View 
                            style={[
                              styles.timeProgressBarFill, 
                              { width: `${timeProgress}%` }
                            ]} 
                          />
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {currentScreen === 'daily' && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Organização Diária</Text>
              
              <View style={styles.dailyCard}>
                <View style={styles.dailyHeader}>
                  <Ionicons name="sunny" size={24} color="#F59E0B" />
                  <Text style={styles.dailyTime}>Manhã (06:00 - 12:00)</Text>
                  <TouchableOpacity 
                    style={styles.addTaskToPeriod}
                    onPress={() => {
                      setEditingTask(null);
                      setNewTask(prev => ({ ...prev, dueTime: '09:00' }));
                      setShowAddTask(true);
                    }}
                  >
                    <Ionicons name="add-circle" size={20} color="#3B82F6" />
                  </TouchableOpacity>
                </View>
                {dailyTasks.morning.length > 0 ? (
                  dailyTasks.morning.map(task => (
                    <TouchableOpacity 
                      key={task.id} 
                      style={styles.dailyTaskItem}
                      onPress={() => toggleTaskCompletion(task.id)}
                    >
                      <View style={[styles.dailyTaskDot, getPriorityStyle(task.priority)]} />
                      <Text style={styles.dailyTaskText}>{task.title}</Text>
                      <Text style={styles.dailyTaskTime}>{task.dueTime}</Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.noTasksText}>Sem tarefas agendadas para este período</Text>
                )}
              </View>
              
              <View style={styles.dailyCard}>
                <View style={styles.dailyHeader}>
                  <Ionicons name="partly-sunny" size={24} color="#3B82F6" />
                  <Text style={styles.dailyTime}>Tarde (12:00 - 18:00)</Text>
                  <TouchableOpacity 
                    style={styles.addTaskToPeriod}
                    onPress={() => {
                      setEditingTask(null);
                      setNewTask(prev => ({ ...prev, dueTime: '14:00' }));
                      setShowAddTask(true);
                    }}
                  >
                    <Ionicons name="add-circle" size={20} color="#3B82F6" />
                  </TouchableOpacity>
                </View>
                {dailyTasks.afternoon.length > 0 ? (
                  dailyTasks.afternoon.map(task => (
                    <TouchableOpacity 
                      key={task.id} 
                      style={styles.dailyTaskItem}
                      onPress={() => toggleTaskCompletion(task.id)}
                    >
                      <View style={[styles.dailyTaskDot, getPriorityStyle(task.priority)]} />
                      <Text style={styles.dailyTaskText}>{task.title}</Text>
                      <Text style={styles.dailyTaskTime}>{task.dueTime}</Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.noTasksText}>Sem tarefas agendadas para este período</Text>
                )}
              </View>
              
              <View style={styles.dailyCard}>
                <View style={styles.dailyHeader}>
                  <Ionicons name="moon" size={24} color="#8B5CF6" />
                  <Text style={styles.dailyTime}>Noite (18:00 - 23:00)</Text>
                  <TouchableOpacity 
                    style={styles.addTaskToPeriod}
                    onPress={() => {
                      setEditingTask(null);
                      setNewTask(prev => ({ ...prev, dueTime: '20:00' }));
                      setShowAddTask(true);
                    }}
                  >
                    <Ionicons name="add-circle" size={20} color="#3B82F6" />
                  </TouchableOpacity>
                </View>
                {dailyTasks.evening.length > 0 ? (
                  dailyTasks.evening.map(task => (
                    <TouchableOpacity 
                      key={task.id} 
                      style={styles.dailyTaskItem}
                      onPress={() => toggleTaskCompletion(task.id)}
                    >
                      <View style={[styles.dailyTaskDot, getPriorityStyle(task.priority)]} />
                      <Text style={styles.dailyTaskText}>{task.title}</Text>
                      <Text style={styles.dailyTaskTime}>{task.dueTime}</Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.noTasksText}>Sem tarefas agendadas para este período</Text>
                )}
              </View>

              {/* Lembretes do dia */}
              <View style={styles.dailyCard}>
                <View style={styles.dailyHeader}>
                  <Ionicons name="notifications" size={24} color="#EF4444" />
                  <Text style={styles.dailyTime}>Lembretes de Hoje</Text>
                  <TouchableOpacity 
                    style={styles.addTaskToPeriod}
                    onPress={() => {
                      setEditingReminder(null);
                      setNewReminder(prev => ({ ...prev, date: new Date().toISOString().split('T')[0] }));
                      setShowAddReminder(true);
                    }}
                  >
                    <Ionicons name="add-circle" size={20} color="#3B82F6" />
                  </TouchableOpacity>
                </View>
                {reminders
                  .filter(reminder => reminder.enabled && reminder.date === new Date().toISOString().split('T')[0])
                  .map(reminder => (
                    <View key={reminder.id} style={styles.reminderItem}>
                      <Ionicons name="alarm" size={16} color="#3B82F6" />
                      <Text style={styles.reminderItemText}>{reminder.title}</Text>
                      <Text style={styles.reminderItemTime}>{reminder.time}</Text>
                    </View>
                  ))}
                {reminders.filter(r => r.enabled && r.date === new Date().toISOString().split('T')[0]).length === 0 && (
                  <Text style={styles.noTasksText}>Nenhum lembrete para hoje</Text>
                )}
              </View>
            </View>
          )}

          {currentScreen === 'projects' && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Todos os Projetos</Text>
                <TouchableOpacity 
                  style={styles.addButton}
                  onPress={() => {
                    setEditingProject(null);
                    setShowAddProject(true);
                  }}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                  <Text style={styles.addButtonText}>Novo Projeto</Text>
                </TouchableOpacity>
              </View>
              
              {projects.map(project => {
                const timeProgress = calculateTimeProgress(project.startDate, project.endDate);
                const daysLeft = calculateDaysLeft(project.endDate);
                
                return (
                  <View key={project.id} style={styles.projectCard}>
                    <View style={styles.projectHeader}>
                      <View style={styles.projectHeaderLeft}>
                        <Text style={styles.projectName}>{project.name}</Text>
                        <View style={styles.progressIndicator}>
                          <Text style={styles.projectProgressLabel}>Progresso Geral: </Text>
                          <Text style={styles.projectProgress}>{project.progress}%</Text>
                        </View>
                      </View>
                      <View style={styles.projectActions}>
                        <TouchableOpacity 
                          style={styles.projectAction}
                          onPress={() => setSelectedProjectForChart(project.id)}
                        >
                          <Ionicons name="stats-chart" size={18} color="#3B82F6" />
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={styles.projectAction}
                          onPress={() => openEditProjectModal(project)}
                        >
                          <Ionicons name="pencil" size={18} color="#6B7280" />
                        </TouchableOpacity>
                        <TouchableOpacity 
                          style={styles.projectAction}
                          onPress={() => {
                            Alert.alert(
                              'Remover projeto',
                              'Deseja remover este projeto?',
                              [
                                { text: 'Cancelar', style: 'cancel' },
                                { text: 'Remover', onPress: () => deleteProject(project.id), style: 'destructive' }
                              ]
                            );
                          }}
                        >
                          <Ionicons name="trash" size={18} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <Text style={styles.projectDescription}>{project.description}</Text>
                    
                    {/* Progresso do tempo */}
                    <View style={styles.timeProgressSection}>
                      <View style={styles.timeProgressInfo}>
                        <Text style={styles.timeProgressText}>Progresso do Tempo:</Text>
                        <Text style={styles.timeProgressPercent}>{timeProgress}%</Text>
                      </View>
                      <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${timeProgress}%` }]} />
                      </View>
                      <View style={styles.timeProgressDates}>
                        <Text style={styles.dateTextSmall}>
                          {new Date(project.startDate).toLocaleDateString('pt-BR')}
                        </Text>
                        <Text style={styles.dateTextSmall}>
                          {new Date(project.endDate).toLocaleDateString('pt-BR')}
                        </Text>
                      </View>
                    </View>
                    
                    {/* Fases do projeto */}
                    <View style={styles.projectPhasesSection}>
                      <View style={styles.phasesHeader}>
                        <Text style={styles.phasesTitle}>Fases do Projeto ({project.phases.length})</Text>
                        <TouchableOpacity 
                          style={styles.addPhaseButtonSmall}
                          onPress={() => {
                            setEditingPhase(null);
                            setShowAddPhase(true);
                            // Armazenar o projeto atual para adicionar fase
                            setSelectedProjectForChart(project.id);
                          }}
                        >
                          <Ionicons name="add" size={16} color="#FFFFFF" />
                          <Text style={styles.addPhaseButtonText}>Nova Fase</Text>
                        </TouchableOpacity>
                      </View>
                      
                      {project.phases.length > 0 ? (
                        project.phases.map((phase, index) => (
                          <View key={phase.id} style={styles.phaseCard}>
                            <View style={styles.phaseHeader}>
                              <View style={styles.phaseLeft}>
                                <Text style={styles.phaseName}>{phase.name}</Text>
                                {phase.description && (
                                  <Text style={styles.phaseDescription}>{phase.description}</Text>
                                )}
                              </View>
                              <View style={styles.phaseActions}>
                                <TouchableOpacity 
                                  style={styles.phaseAction}
                                  onPress={() => openEditPhaseModal(project.id, phase)}
                                >
                                  <Ionicons name="pencil" size={16} color="#6B7280" />
                                </TouchableOpacity>
                                <TouchableOpacity 
                                  style={styles.phaseAction}
                                  onPress={() => {
                                    Alert.alert(
                                      'Remover fase',
                                      'Deseja remover esta fase?',
                                      [
                                        { text: 'Cancelar', style: 'cancel' },
                                        { text: 'Remover', onPress: () => deletePhase(project.id, phase.id), style: 'destructive' }
                                      ]
                                    );
                                  }}
                                >
                                  <Ionicons name="trash" size={16} color="#EF4444" />
                                </TouchableOpacity>
                              </View>
                            </View>
                            
                            <View style={styles.phaseProgressSection}>
                              <View style={styles.phaseProgressInfo}>
                                <Text style={styles.phaseProgressText}>Progresso:</Text>
                                <Text style={styles.phaseProgressPercent}>{phase.progress}%</Text>
                              </View>
                              <View style={styles.phaseProgressBar}>
                                <View style={[styles.phaseProgressFill, { width: `${phase.progress}%` }]} />
                              </View>
                            </View>
                            
                            {phase.deadline && (
                              <Text style={styles.phaseDeadline}>
                                Prazo: {new Date(phase.deadline).toLocaleDateString('pt-BR')}
                              </Text>
                            )}
                            
                            {/* Tarefas da fase */}
                            <View style={styles.phaseTasksSection}>
                              <View style={styles.phaseTasksHeader}>
                                <Text style={styles.phaseTasksTitle}>Tarefas ({phase.tasks.length})</Text>
                                <TouchableOpacity 
                                  style={styles.addTaskToPhaseButton}
                                  onPress={() => addTaskToProjectPhase(project.id, phase.id)}
                                >
                                  <Ionicons name="add-circle" size={16} color="#3B82F6" />
                                  <Text style={styles.addTaskToPhaseText}>Nova Tarefa</Text>
                                </TouchableOpacity>
                              </View>
                              
                              {phase.tasks.length > 0 ? (
                                phase.tasks.map((task, taskIndex) => {
                                  const taskProgress = calculateTaskProgress(task);
                                  
                                  return (
                                    <View key={task.id} style={styles.phaseTaskItem}>
                                      <View style={styles.phaseTaskLeft}>
                                        <TouchableOpacity 
                                          style={[styles.phaseTaskCheckbox, task.completed && styles.phaseTaskCheckboxCompleted]}
                                          onPress={() => toggleTaskCompletion(task.id)}
                                        >
                                          {task.completed && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
                                        </TouchableOpacity>
                                        <View style={styles.phaseTaskInfo}>
                                          <Text style={[styles.phaseTaskTitle, task.completed && styles.phaseTaskCompleted]}>
                                            {task.title}
                                          </Text>
                                          {task.subtasks && task.subtasks.length > 0 && (
                                            <Text style={styles.phaseTaskSubtasks}>
                                              {task.subtasks.filter(st => st.completed).length}/{task.subtasks.length} subtarefas
                                            </Text>
                                          )}
                                        </View>
                                      </View>
                                      <View style={styles.phaseTaskProgress}>
                                        <Text style={styles.phaseTaskProgressText}>{taskProgress}%</Text>
                                      </View>
                                    </View>
                                  );
                                })
                              ) : (
                                <Text style={styles.noPhaseTasksText}>Nenhuma tarefa nesta fase</Text>
                              )}
                            </View>
                          </View>
                        ))
                      ) : (
                        <View style={styles.noPhasesContainer}>
                          <Ionicons name="layers" size={48} color="#D1D5DB" />
                          <Text style={styles.noPhasesText}>Nenhuma fase adicionada</Text>
                          <TouchableOpacity 
                            style={styles.addPhaseButton}
                            onPress={() => {
                              setEditingPhase(null);
                              setShowAddPhase(true);
                              setSelectedProjectForChart(project.id);
                            }}
                          >
                            <Ionicons name="add" size={16} color="#FFFFFF" />
                            <Text style={styles.addPhaseButtonText}>Adicionar Primeira Fase</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                    
                    <View style={styles.projectFooter}>
                      <View style={styles.projectDatesFull}>
                        <View style={styles.dateContainer}>
                          <Text style={styles.dateLabel}>Data de Início:</Text>
                          <Text style={styles.dateValue}>
                            {new Date(project.startDate).toLocaleDateString('pt-BR', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </Text>
                        </View>
                        <View style={styles.dateContainer}>
                          <Text style={styles.dateLabel}>Data de Término:</Text>
                          <Text style={styles.dateValue}>
                            {new Date(project.endDate).toLocaleDateString('pt-BR', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </Text>
                        </View>
                      </View>
                      
                      <View style={styles.daysLeftContainer}>
                        <Text style={styles.daysLeftLabel}>Dias restantes:</Text>
                        <View style={[styles.daysLeftBadge, daysLeft <= 7 && styles.daysLeftWarning]}>
                          <Text style={styles.daysLeftText}>
                            {daysLeft} {daysLeft === 1 ? 'dia' : 'dias'}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {currentScreen === 'reminders' && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Meus Lembretes</Text>
                <TouchableOpacity 
                  style={styles.addButton}
                  onPress={() => {
                    setEditingReminder(null);
                    setShowAddReminder(true);
                  }}
                >
                  <Ionicons name="add" size={20} color="#FFFFFF" />
                  <Text style={styles.addButtonText}>Novo</Text>
                </TouchableOpacity>
              </View>
              
              {reminders.map(reminder => (
                <View key={reminder.id} style={styles.reminderCard}>
                  <View style={styles.reminderHeader}>
                    <View style={styles.reminderLeft}>
                      <Switch
                        value={reminder.enabled}
                        onValueChange={() => toggleReminder(reminder.id)}
                        trackColor={{ false: '#D1D5DB', true: '#10B981' }}
                        thumbColor="#FFFFFF"
                      />
                      <View style={styles.reminderInfo}>
                        <Text style={[
                          styles.reminderTitle,
                          !reminder.enabled && styles.reminderDisabled
                        ]}>
                          {reminder.title}
                        </Text>
                        <Text style={styles.reminderTime}>
                          <Ionicons name="time" size={12} color="#6B7280" /> {reminder.time} • 
                          <Ionicons name="calendar" size={12} color="#6B7280" /> {new Date(reminder.date).toLocaleDateString('pt-BR')}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.repeatBadge}>
                      <Text style={styles.repeatText}>
                        {reminder.repeat === 'daily' ? 'Diário' : 
                         reminder.repeat === 'weekly' ? 'Semanal' : 
                         reminder.repeat === 'monthly' ? 'Mensal' : 'Único'}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.reminderFooter}>
                    <Text style={styles.repeatInfo}>
                      Repete: {reminder.repeat === 'daily' ? 'Diariamente' : 
                              reminder.repeat === 'weekly' ? 'Semanalmente' : 
                              reminder.repeat === 'monthly' ? 'Mensalmente' : 'Não se repete'}
                    </Text>
                    <View style={styles.reminderActions}>
                      <TouchableOpacity 
                        style={styles.reminderActionButton}
                        onPress={() => openEditReminderModal(reminder)}
                      >
                        <Ionicons name="pencil" size={16} color="#3B82F6" />
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={styles.reminderActionButton}
                        onPress={() => {
                          Alert.alert(
                            'Remover lembrete',
                            'Deseja remover este lembrete?',
                            [
                              { text: 'Cancelar', style: 'cancel' },
                              { text: 'Remover', onPress: () => deleteReminder(reminder.id), style: 'destructive' }
                            ]
                          );
                        }}
                      >
                        <Ionicons name="trash-outline" size={16} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
              
              <View style={styles.reminderTips}>
                <Text style={styles.tipsTitle}>📋 Dicas para Lembretes:</Text>
                <Text style={styles.tip}>• Lembretes diários são ideais para hábitos</Text>
                <Text style={styles.tip}>• Lembretes semanais para reuniões recorrentes</Text>
                <Text style={styles.tip}>• Configure horários estratégicos</Text>
                <Text style={styles.tip}>• Use diferentes repetições para diferentes necessidades</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Botão flutuante */}
        <TouchableOpacity 
          style={styles.fab}
          onPress={() => {
            if (currentScreen === 'main') {
              setEditingTask(null);
              setShowAddTask(true);
            } else if (currentScreen === 'projects') {
              setEditingProject(null);
              setShowAddProject(true);
            } else if (currentScreen === 'reminders') {
              setEditingReminder(null);
              setShowAddReminder(true);
            } else if (currentScreen === 'daily') {
              setEditingTask(null);
              setShowAddTask(true);
            }
          }}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Modal de detalhes do projeto */}
        {selectedProjectForChart && (
          <ProjectDetailsModal
            project={projects.find(p => p.id === selectedProjectForChart)}
            visible={!!selectedProjectForChart}
            onClose={() => setSelectedProjectForChart(null)}
          />
        )}

        {/* Seletores de data/hora */}
        {showDatePicker && (
          <DateTimePicker
            value={currentDate}
            mode="date"
            display="default"
            onChange={onDateChange}
          />
        )}
        
        {showTimePicker && (
          <DateTimePicker
            value={currentTime}
            mode="time"
            display="default"
            onChange={onTimeChange}
          />
        )}

        {/* Modal para adicionar/editar tarefa */}
        <Modal
          visible={showAddTask}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddTask(false)}
        >
          <TouchableWithoutFeedback onPress={() => setShowAddTask(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                      {editingTask ? 'Editar Tarefa' : 'Nova Tarefa'}
                    </Text>
                    <TouchableOpacity onPress={() => setShowAddTask(false)}>
                      <Ionicons name="close" size={24} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                  
                  <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                    <TextInput
                      style={styles.input}
                      placeholder="Título da tarefa *"
                      value={newTask.title}
                      onChangeText={(text) => setNewTask({...newTask, title: text})}
                    />
                    
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      placeholder="Descrição"
                      value={newTask.description}
                      onChangeText={(text) => setNewTask({...newTask, description: text})}
                      multiline
                      numberOfLines={4}
                    />
                    
                    <View style={styles.row}>
                      <TouchableOpacity 
                        style={styles.halfInput}
                        onPress={() => showDateTimePicker('taskDate')}
                      >
                        <Text style={styles.pickerLabel}>Data de vencimento</Text>
                        <View style={styles.dateTimeInput}>
                          <Text style={styles.dateTimeText}>
                            {new Date(newTask.dueDate).toLocaleDateString('pt-BR')}
                          </Text>
                          <Ionicons name="calendar" size={20} color="#3B82F6" />
                        </View>
                      </TouchableOpacity>
                      
                      <TouchableOpacity 
                        style={styles.halfInput}
                        onPress={() => showDateTimePicker('taskTime')}
                      >
                        <Text style={styles.pickerLabel}>Horário</Text>
                        <View style={styles.dateTimeInput}>
                          <Text style={styles.dateTimeText}>{newTask.dueTime}</Text>
                          <Ionicons name="time" size={20} color="#3B82F6" />
                        </View>
                      </TouchableOpacity>
                    </View>
                    
                    <View style={styles.row}>
                      <View style={styles.halfInput}>
                        <Text style={styles.pickerLabel}>Categoria</Text>
                        <TextInput
                          style={styles.input}
                          placeholder="Ex: Trabalho"
                          value={newTask.category}
                          onChangeText={(text) => setNewTask({...newTask, category: text})}
                        />
                      </View>
                    </View>
                    
                    <View style={styles.pickerContainer}>
                      <Text style={styles.pickerLabel}>Prioridade</Text>
                      <View style={styles.priorityOptions}>
                        {['low', 'medium', 'high'].map((priority) => (
                          <TouchableOpacity
                            key={priority}
                            style={[
                              styles.priorityOption,
                              newTask.priority === priority && 
                              (priority === 'low' ? styles.priorityLowActive : 
                               priority === 'medium' ? styles.priorityMediumActive : 
                               styles.priorityHighActive)
                            ]}
                            onPress={() => setNewTask({...newTask, priority: priority as any})}
                          >
                            <Text style={[
                              styles.priorityOptionText,
                              newTask.priority === priority && styles.priorityOptionTextActive
                            ]}>
                              {priority === 'high' ? 'Alta' : 
                               priority === 'medium' ? 'Média' : 'Baixa'}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                    
                    <TouchableOpacity 
                      style={styles.modalButton} 
                      onPress={editingTask ? editTask : addTask}
                    >
                      <Text style={styles.modalButtonText}>
                        {editingTask ? 'Atualizar Tarefa' : 'Adicionar Tarefa'}
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* Modal para adicionar/editar projeto */}
        <Modal
          visible={showAddProject}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddProject(false)}
        >
          <TouchableWithoutFeedback onPress={() => setShowAddProject(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                      {editingProject ? 'Editar Projeto' : 'Novo Projeto'}
                    </Text>
                    <TouchableOpacity onPress={() => setShowAddProject(false)}>
                      <Ionicons name="close" size={24} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                  
                  <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                    <View style={styles.projectTips}>
                      <Ionicons name="bulb" size={16} color="#F59E0B" />
                      <Text style={styles.tipText}>
                        Dica: Defina datas realistas para início e término!
                      </Text>
                    </View>
                    
                    <TextInput
                      style={styles.input}
                      placeholder="Nome do projeto *"
                      value={newProject.name}
                      onChangeText={(text) => setNewProject({...newProject, name: text})}
                    />
                    
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      placeholder="Descrição do projeto"
                      value={newProject.description}
                      onChangeText={(text) => setNewProject({...newProject, description: text})}
                      multiline
                      numberOfLines={4}
                    />
                    
                    <View style={styles.row}>
                      <TouchableOpacity 
                        style={styles.halfInput}
                        onPress={() => showDateTimePicker('projectStart')}
                      >
                        <Text style={styles.pickerLabel}>Data de início *</Text>
                        <View style={styles.dateTimeInput}>
                          <Text style={styles.dateTimeText}>
                            {new Date(newProject.startDate).toLocaleDateString('pt-BR')}
                          </Text>
                          <Ionicons name="calendar" size={20} color="#3B82F6" />
                        </View>
                      </TouchableOpacity>
                      
                      <TouchableOpacity 
                        style={styles.halfInput}
                        onPress={() => showDateTimePicker('projectEnd')}
                      >
                        <Text style={styles.pickerLabel}>Data de término *</Text>
                        <View style={styles.dateTimeInput}>
                          <Text style={styles.dateTimeText}>
                            {new Date(newProject.endDate).toLocaleDateString('pt-BR')}
                          </Text>
                          <Ionicons name="calendar" size={20} color="#3B82F6" />
                        </View>
                      </TouchableOpacity>
                    </View>
                    
                    {/* Preview do período */}
                    {newProject.startDate && newProject.endDate && (
                      <View style={styles.datePreview}>
                        <Text style={styles.datePreviewText}>
                          Período: {new Date(newProject.startDate).toLocaleDateString('pt-BR')} até {new Date(newProject.endDate).toLocaleDateString('pt-BR')}
                        </Text>
                        <Text style={styles.datePreviewSubtext}>
                          Total: {calculateDaysLeft(newProject.startDate) + calculateDaysLeft(newProject.endDate)} dias
                        </Text>
                      </View>
                    )}
                    
                    <TouchableOpacity 
                      style={styles.modalButton} 
                      onPress={editingProject ? editProject : addProject}
                    >
                      <Text style={styles.modalButtonText}>
                        {editingProject ? 'Atualizar Projeto' : 'Criar Projeto'}
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* Modal para adicionar/editar fase */}
        <Modal
          visible={showAddPhase}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddPhase(false)}
        >
          <TouchableWithoutFeedback onPress={() => setShowAddPhase(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                      {editingPhase ? 'Editar Fase' : 'Nova Fase'}
                    </Text>
                    <TouchableOpacity onPress={() => setShowAddPhase(false)}>
                      <Ionicons name="close" size={24} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                  
                  <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                    <View style={styles.projectTips}>
                      <Ionicons name="bulb" size={16} color="#F59E0B" />
                      <Text style={styles.tipText}>
                        Dica: As fases representam etapas do projeto (ex: Planejamento, Desenvolvimento, Testes)
                      </Text>
                    </View>
                    
                    <TextInput
                      style={styles.input}
                      placeholder="Nome da fase *"
                      value={newPhase.name}
                      onChangeText={(text) => setNewPhase({...newPhase, name: text})}
                    />
                    
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      placeholder="Descrição (opcional)"
                      value={newPhase.description}
                      onChangeText={(text) => setNewPhase({...newPhase, description: text})}
                      multiline
                      numberOfLines={3}
                    />
                    
                    <TouchableOpacity 
                      style={styles.dateTimeInput}
                      onPress={() => {
                        setPickerType('phaseDeadline');
                        setShowDatePicker(true);
                      }}
                    >
                      <Text style={newPhase.deadline ? styles.dateTimeText : styles.placeholderText}>
                        {newPhase.deadline 
                          ? new Date(newPhase.deadline).toLocaleDateString('pt-BR')
                          : 'Definir prazo (opcional)'
                        }
                      </Text>
                      <Ionicons name="calendar" size={20} color="#3B82F6" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                      style={styles.modalButton} 
                      onPress={() => {
                        if (editingPhase) {
                          editPhase(editingPhase.projectId, editingPhase.phase.id);
                        } else if (selectedProjectForChart) {
                          addPhase(selectedProjectForChart);
                        }
                      }}
                    >
                      <Text style={styles.modalButtonText}>
                        {editingPhase ? 'Atualizar Fase' : 'Adicionar Fase'}
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* Modal para adicionar/editar lembrete */}
        <Modal
          visible={showAddReminder}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddReminder(false)}
        >
          <TouchableWithoutFeedback onPress={() => setShowAddReminder(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>
                      {editingReminder ? 'Editar Lembrete' : 'Novo Lembrete'}
                    </Text>
                    <TouchableOpacity onPress={() => setShowAddReminder(false)}>
                      <Ionicons name="close" size={24} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                  
                  <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                    <TextInput
                      style={styles.input}
                      placeholder="Título do lembrete *"
                      value={newReminder.title}
                      onChangeText={(text) => setNewReminder({...newReminder, title: text})}
                    />
                    
                    <View style={styles.row}>
                      <TouchableOpacity 
                        style={styles.halfInput}
                        onPress={() => showDateTimePicker('reminderDate')}
                      >
                        <Text style={styles.pickerLabel}>Data</Text>
                        <View style={styles.dateTimeInput}>
                          <Text style={styles.dateTimeText}>
                            {new Date(newReminder.date).toLocaleDateString('pt-BR')}
                          </Text>
                          <Ionicons name="calendar" size={20} color="#3B82F6" />
                        </View>
                      </TouchableOpacity>
                      
                      <TouchableOpacity 
                        style={styles.halfInput}
                        onPress={() => showDateTimePicker('reminderTime')}
                      >
                        <Text style={styles.pickerLabel}>Horário</Text>
                        <View style={styles.dateTimeInput}>
                          <Text style={styles.dateTimeText}>{newReminder.time}</Text>
                          <Ionicons name="time" size={20} color="#3B82F6" />
                        </View>
                      </TouchableOpacity>
                    </View>
                    
                    <View style={styles.repeatSection}>
                      <Text style={styles.repeatLabel}>Repetição</Text>
                      <View style={styles.repeatOptions}>
                        {['daily', 'weekly', 'monthly', 'none'].map((repeat) => (
                          <TouchableOpacity
                            key={repeat}
                            style={[
                              styles.repeatOption,
                              newReminder.repeat === repeat && styles.repeatOptionActive
                            ]}
                            onPress={() => setNewReminder({...newReminder, repeat: repeat as any})}
                          >
                            <Text style={[
                              styles.repeatOptionText,
                              newReminder.repeat === repeat && styles.repeatOptionTextActive
                            ]}>
                              {repeat === 'daily' ? 'Diário' : 
                               repeat === 'weekly' ? 'Semanal' : 
                               repeat === 'monthly' ? 'Mensal' : 'Não repetir'}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                    
                    <TouchableOpacity 
                      style={styles.modalButton} 
                      onPress={editingReminder ? editReminder : addReminder}
                    >
                      <Text style={styles.modalButtonText}>
                        {editingReminder ? 'Atualizar Lembrete' : 'Adicionar Lembrete'}
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>

        {/* Modal para adicionar subtarefa */}
        <Modal
          visible={!!showAddSubtask}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowAddSubtask(null)}
        >
          <TouchableWithoutFeedback onPress={() => setShowAddSubtask(null)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback>
                <View style={styles.modalContent}>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>Nova Subtarefa</Text>
                    <TouchableOpacity onPress={() => setShowAddSubtask(null)}>
                      <Ionicons name="close" size={24} color="#6B7280" />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.modalScroll}>
                    <View style={styles.projectTips}>
                      <Ionicons name="bulb" size={16} color="#F59E0B" />
                      <Text style={styles.tipText}>
                        Dica: Divida tarefas grandes em subtarefas menores para melhor controle!
                      </Text>
                    </View>
                    
                    <TextInput
                      style={styles.input}
                      placeholder="Título da subtarefa *"
                      value={newSubtask}
                      onChangeText={setNewSubtask}
                    />
                    
                    <TouchableOpacity 
                      style={styles.modalButton} 
                      onPress={() => showAddSubtask && addSubtask(showAddSubtask)}
                    >
                      <Text style={styles.modalButtonText}>Adicionar Subtarefa</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </Animated.View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  animatedContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  profileButton: {
    padding: 4,
  },
  greetingContainer: {
    backgroundColor: '#3B82F6',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  greetingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  motivationalText: {
    fontSize: 14,
    color: '#DBEAFE',
    fontStyle: 'italic',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  statCard: {
    alignItems: 'center',
    minWidth: 70,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  navButton: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  activeNavButton: {
    backgroundColor: '#3B82F6',
  },
  navText: {
    fontSize: 12,
    color: '#3B82F6',
    marginTop: 4,
  },
  activeNavText: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 4,
    fontSize: 14,
  },
  taskItem: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  taskLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  checkboxCompleted: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  taskCompleted: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  taskDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  taskDescription: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  taskTime: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 8,
  },
  priorityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  priorityHigh: {
    backgroundColor: '#FEE2E2',
  },
  priorityMedium: {
    backgroundColor: '#FEF3C7',
  },
  priorityLow: {
    backgroundColor: '#D1FAE5',
  },
  priorityText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  subtasksInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  subtasksText: {
    fontSize: 12,
    color: '#6B7280',
  },
  miniProgressBar: {
    width: 60,
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
  },
  miniProgressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 16,
    marginTop: 12,
  },
  emptyButton: {
    marginTop: 16,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  projectCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  projectHeaderLeft: {
    flex: 1,
  },
  projectName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  projectProgressLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  progressIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  projectProgress: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  projectDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  projectPhases: {
    marginBottom: 12,
  },
  phasesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  phaseMiniCard: {
    backgroundColor: '#F9FAFB',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
  },
  phaseMiniName: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
    marginBottom: 4,
  },
  phaseMiniProgress: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  phaseMiniBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
    marginRight: 8,
  },
  phaseMiniFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
  },
  phaseMiniPercent: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '600',
  },
  noPhasesText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 4,
  },
  projectActions: {
    flexDirection: 'row',
  },
  projectAction: {
    padding: 6,
    marginLeft: 8,
  },
  projectFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  projectDates: {
    alignItems: 'center',
  },
  projectDatesFull: {
    marginBottom: 12,
  },
  dateContainer: {
    marginBottom: 8,
  },
  dateLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
    fontWeight: '500',
  },
  dateValue: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  dateLabelSmall: {
    fontSize: 10,
    color: '#6B7280',
  },
  dateValueSmall: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  dateTextSmall: {
    fontSize: 10,
    color: '#6B7280',
  },
  daysLeftContainer: {
    alignItems: 'center',
  },
  daysLeftLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  daysLeftBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  daysLeftWarning: {
    backgroundColor: '#FEF3C7',
  },
  daysLeftText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },
  // Gráficos e progresso
  timeProgressSection: {
    marginBottom: 12,
  },
  timeProgressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timeProgressText: {
    fontSize: 14,
    color: '#6B7280',
  },
  timeProgressPercent: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  timeProgressDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  timeProgressBarSmall: {
    marginTop: 8,
  },
  timeProgressHeaderSmall: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timeProgressLabelSmall: {
    fontSize: 12,
    color: '#6B7280',
  },
  timeProgressPercentageSmall: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
  },
  timeProgressBarTrack: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  timeProgressBarFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 3,
  },
  // Fases do projeto
  projectPhasesSection: {
    marginBottom: 12,
  },
  phasesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addPhaseButtonSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addPhaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  addPhaseButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 12,
    marginLeft: 4,
  },
  phaseCard: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  phaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  phaseLeft: {
    flex: 1,
  },
  phaseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  phaseDescription: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },
  phaseActions: {
    flexDirection: 'row',
  },
  phaseAction: {
    padding: 4,
    marginLeft: 8,
  },
  phaseProgressSection: {
    marginBottom: 8,
  },
  phaseProgressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  phaseProgressText: {
    fontSize: 12,
    color: '#6B7280',
  },
  phaseProgressPercent: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
  },
  phaseProgressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  phaseProgressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
  },
  phaseDeadline: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  phaseTasksSection: {
    marginTop: 8,
  },
  phaseTasksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  phaseTasksTitle: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  addTaskToPhaseButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addTaskToPhaseText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
    marginLeft: 4,
  },
  phaseTaskItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 6,
    marginBottom: 6,
  },
  phaseTaskLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  phaseTaskCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  phaseTaskCheckboxCompleted: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  phaseTaskInfo: {
    flex: 1,
  },
  phaseTaskTitle: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 2,
  },
  phaseTaskCompleted: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  phaseTaskSubtasks: {
    fontSize: 11,
    color: '#6B7280',
  },
  phaseTaskProgress: {
    marginLeft: 8,
  },
  phaseTaskProgressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
  },
  noPhaseTasksText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: 8,
  },
  noPhasesContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  dailyCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  dailyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dailyTime: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
    flex: 1,
  },
  addTaskToPeriod: {
    padding: 4,
  },
  dailyTaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dailyTaskDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  dailyTaskText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
  },
  dailyTaskTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  reminderItemText: {
    fontSize: 14,
    color: '#374151',
    flex: 1,
    marginLeft: 8,
  },
  reminderItemTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  reminderCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  reminderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reminderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  reminderInfo: {
    marginLeft: 12,
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  reminderDisabled: {
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  reminderTime: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  repeatBadge: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  repeatText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7C3AED',
  },
  reminderFooter: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  repeatInfo: {
    fontSize: 12,
    color: '#6B7280',
  },
  reminderActions: {
    flexDirection: 'row',
  },
  reminderActionButton: {
    padding: 4,
    marginLeft: 8,
  },
  reminderTips: {
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0369A1',
    marginBottom: 8,
  },
  tip: {
    fontSize: 14,
    color: '#0C4A6E',
    marginBottom: 4,
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  circularChartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularChartText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#111827',
  },
  // Estilos para modais
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: height * 0.85,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  modalScroll: {
    padding: 20,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    color: '#111827',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  halfInput: {
    width: '48%',
  },
  dateTimeInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  dateTimeText: {
    fontSize: 16,
    color: '#111827',
  },
  placeholderText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  pickerContainer: {
    marginBottom: 12,
  },
  pickerLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  priorityOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priorityOption: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 2,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  priorityOptionText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  priorityOptionTextActive: {
    color: '#FFFFFF',
  },
  priorityLowActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  priorityMediumActive: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  priorityHighActive: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  repeatSection: {
    marginBottom: 12,
  },
  repeatLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  repeatOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  repeatOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
    marginBottom: 8,
  },
  repeatOptionActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  repeatOptionText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  repeatOptionTextActive: {
    color: '#FFFFFF',
  },
  modalButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  projectTips: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#0C4A6E',
    marginLeft: 8,
    flex: 1,
  },
  datePreview: {
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  datePreviewText: {
    fontSize: 14,
    color: '#0C4A6E',
    fontWeight: '500',
  },
  datePreviewSubtext: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  // Estilos para modal de detalhes do projeto
  projectHeaderModal: {
    marginBottom: 20,
  },
  projectNameModal: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  projectDescriptionModal: {
    fontSize: 16,
    color: '#6B7280',
    lineHeight: 24,
  },
  chartSection: {
    marginBottom: 20,
  },
  chartSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  progressCharts: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  progressChartItem: {
    alignItems: 'center',
  },
  chartLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  datesSection: {
    marginBottom: 20,
  },
  datesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  datesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  dateItem: {
    width: '48%',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
  },
  dateLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  timeProgressContainer: {
    marginTop: 12,
  },
  timeProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeProgressLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  timeProgressPercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  timeProgressBar: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  timeProgressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 4,
  },
  timeProgressDates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  phasesDetails: {
    marginBottom: 20,
  },
  phasesDetailsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  phaseDetailCard: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  phaseDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  phaseDetailName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    flex: 1,
  },
  phaseProgressBadge: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  phaseProgressText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  phaseDeadlineDetail: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  phaseTasksCount: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  phaseProgressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  phaseProgressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 3,
  },
});

export default TaskManager;