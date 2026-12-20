import { NodeSSH } from 'node-ssh';

// 🔴 07.10: после успешного connect() ssh2 может получить ECONNRESET от удалённой стороны
// (хостер рвёт соединение, узел перезагружается посреди бэкапа). У клиента не было слушателя
// 'error', Node считал это необработанным и ронял весь станок — 14 рестартов за 8 дней.
// Теперь ошибка сокета после подключения только логируется: текущая команда сама завершится
// отказом через reject execCommand/getFile, а процесс живёт дальше.
export class SafeSSH extends NodeSSH {
  override async connect(config: Parameters<NodeSSH['connect']>[0]): Promise<this> {
    const res = await super.connect(config);
    this.connection?.on('error', (e: NodeJS.ErrnoException) => {
      console.warn(`SSH ${config.host ?? '?'}: ошибка сокета после подключения: ${e.code ?? e.message}`);
    });
    return res;
  }
}
