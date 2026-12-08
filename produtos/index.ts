import type { DefinicaoDeProduto } from '../core/config/produto';
import { brcpix } from './brcpix/produto';
import { globaldex } from './globaldex/produto';
import { verticos } from './verticos/produto';

/** Produtos com automação. Para adicionar um, crie produtos/<produto>/produto.ts e registre aqui. */
export const PRODUTOS: readonly DefinicaoDeProduto[] = [brcpix, globaldex, verticos];
