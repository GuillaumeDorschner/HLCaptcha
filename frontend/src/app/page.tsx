import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Captcha from '@/components/ui/captcha';

export default function Home() {
  return (
    <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start">
        <h1 className={'text-7xl'}>Random web site</h1>
        <p className={'text-2xl'}>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque a mattis quam. Morbi nec felis metus. Nulla
          consequat aliquam dolor nec convallis. Integer ut sem quis mauris malesuada interdum. In hac habitasse platea
          dictumst. Donec sed malesuada lacus. Vestibulum luctus tortor aliquam enim volutpat tristique. Ut venenatis
          arcu id mollis mollis. Ut fermentum nibh ligula, at tempor nisi dictum vitae. Integer quis quam sit amet arcu
          ornare ultrices. Etiam placerat finibus placerat. Aenean massa mauris, egestas feugiat neque dignissim,
          molestie eleifend enim. Aenean semper dictum erat non eleifend. Sed tristique, leo et dapibus ultricies, quam
          felis hendrerit ligula, eu congue magna massa eget purus. Duis posuere libero in neque vestibulum, et aliquam
          risus hendrerit. Mauris maximus imperdiet nisl condimentum accumsan. Quisque aliquet massa vitae augue
          efficitur condimentum. Morbi porta in erat id faucibus. Vestibulum pretium augue at dignissim consectetur.
          Integer et interdum nunc, eget sodales elit. Aliquam erat volutpat. Suspendisse nec sapien quis elit accumsan
          egestas ac vitae libero. Nullam sit amet nulla luctus est laoreet aliquet. Suspendisse et accumsan diam.
          Nullam tellus sem, hendrerit ut augue a, elementum luctus arcu. Praesent neque mi, dictum ut mi eu, aliquet
          facilisis arcu. Cras est risus, dapibus vel purus sit amet, placerat rhoncus magna. Praesent euismod, orci ut
          condimentum iaculis, velit dolor ornare quam, in interdum urna ligula et tortor. Morbi in urna facilisis ipsum
          consectetur condimentum ut eget massa. Pellentesque laoreet orci quis purus interdum tempor. Praesent eleifend
          ex et lorem bibendum, sit amet hendrerit nulla blandit. Ut iaculis auctor massa eget aliquam. Nullam laoreet
          ante in purus rutrum volutpat. Duis in pretium odio. Mauris volutpat, libero eget elementum consequat, nunc
          nisl pretium ipsum, nec luctus justo neque in lacus. Vivamus vehicula, est accumsan tincidunt mattis, felis
          tellus pulvinar quam, sit amet auctor sem neque ac lorem. Donec gravida enim ac enim ultricies ultrices.
          Pellentesque in libero imperdiet, commodo urna eget, ullamcorper lectus. Maecenas eget urna ipsum. Quisque
          vehicula convallis ex quis viverra. Morbi lacus erat, faucibus eu felis sit amet, vehicula suscipit leo.
          Integer ac sagittis ipsum. Proin nec neque non felis tincidunt blandit et id dolor. Nulla sed semper ante.
          Etiam vulputate ligula eget sapien ornare, a sodales turpis malesuada. Curabitur pretium malesuada maximus.
          Nulla quis suscipit sapien. Donec quis justo nisl. Vivamus sit amet sem ultricies, porta nulla a, posuere
          neque. Aenean nisl ante, maximus eget eros in, interdum lobortis urna. In pretium commodo ante, et egestas
          lectus varius et. Ut justo dolor, fringilla sit amet sodales a, finibus non nisl. Quisque ornare porta diam at
          vestibulum. Vivamus lobortis felis vel aliquam efficitur. Donec mattis diam non augue gravida, at lobortis
          orci vehicula. Phasellus tincidunt ut urna vel semper. Maecenas neque ante, dignissim at mattis eu, tincidunt
          sit amet elit. Sed congue quam in nisi tempus interdum. Maecenas sed ligula vitae nisi fringilla ullamcorper
          ut a turpis. Maecenas molestie leo in feugiat volutpat. Nulla feugiat condimentum feugiat. Aenean sagittis
          fermentum luctus. Vivamus in orci a felis finibus pharetra quis ut tortor. Nulla enim dui, congue elementum
          elementum a, maximus in erat. Aliquam rhoncus nibh eu enim posuere consectetur. Integer cursus viverra risus,
          id bibendum quam ultricies ac. Praesent pulvinar quis justo sit amet sagittis. Integer eros leo, finibus ac
          elementum sit amet, posuere quis nisi. Ut eu hendrerit leo. Vestibulum tincidunt nibh velit, eu sollicitudin
          arcu ullamcorper eu. Praesent vitae aliquam nisl. Donec iaculis eu nisi at porta. Donec et tellus ut magna
          accumsan efficitur id id eros. Proin libero magna, feugiat in lacus ut, cursus sagittis ipsum. Maecenas in dui
          ante. Pellentesque felis elit, maximus id tempus in, rhoncus id massa. Quisque consequat lorem sed massa
          sollicitudin, posuere rutrum diam congue. Proin aliquet, urna et aliquam eleifend, ipsum leo mattis lorem, at
          laoreet tellus nibh nec tortor. Suspendisse ipsum erat, sodales ac cursus sit amet, ornare vitae justo.
          Vestibulum orci nisi, tristique a nunc nec, congue ultricies sem. Etiam volutpat est tellus, ut bibendum
          ligula dictum et. Etiam vestibulum erat id lacus rutrum convallis. Mauris consectetur luctus pulvinar. Mauris
          aliquet turpis ante, eu iaculis odio ullamcorper eu. Donec sit amet hendrerit massa, a mattis lacus. Fusce in
          nulla sed neque tincidunt aliquam id vel erat. Donec euismod metus vitae ligula maximus ornare. Interdum et
          malesuada fames ac ante ipsum primis in faucibus. Proin sed rhoncus erat. Nam dictum fringilla quam, vitae
          fringilla tellus fringilla ultrices. Aenean quis ligula ligula. Quisque dui libero, elementum sed erat varius,
          efficitur vehicula velit. Duis vehicula ligula nec felis pharetra, vestibulum lobortis purus tincidunt.
          Pellentesque suscipit, felis vitae congue varius, lacus odio venenatis magna, quis posuere eros dui sit amet
          eros. Vivamus sed placerat dui. Morbi tortor lacus, ullamcorper ac eleifend sed, luctus at ipsum. Aenean
          sollicitudin libero eget diam suscipit pretium. Vivamus mi leo, varius vel erat a, fermentum commodo libero.
          Suspendisse nec nisl sit amet quam vehicula posuere et sed quam. Cras mattis dapibus enim ut laoreet.
          Vestibulum vel purus leo. Curabitur congue gravida ante at fermentum. Aenean auctor ligula odio, a ultricies
          justo posuere ac. Vestibulum sit amet rutrum elit, vitae consequat turpis. Sed consequat elit lorem, in
          aliquam orci sagittis eu. Vestibulum erat ligula, feugiat a lacus eget, gravida laoreet ligula. In condimentum
          urna turpis. Sed eu magna vitae risus sollicitudin pellentesque. Fusce justo nisl, convallis et rhoncus a,
          sodales vitae tortor. Praesent posuere porta nulla vitae tempus. Nullam libero sem, suscipit vel nisi sit
          amet, volutpat mollis felis. Morbi nec mollis nisl, quis condimentum elit. Morbi turpis eros, viverra nec
          metus ac, bibendum viverra augue. Nunc varius pellentesque eros. Aliquam congue molestie urna, non molestie
          velit lacinia a. Maecenas luctus rhoncus arcu ac rhoncus. Vivamus imperdiet metus ac elit faucibus tempus. Sed
          at consequat enim. Nunc sed nulla sodales, luctus ligula ut, interdum arcu. Praesent ut diam quis metus
          fermentum tincidunt. Pellentesque consequat sapien orci, a pellentesque dui scelerisque vitae. Ut lacinia eu
          leo eu congue. Nulla imperdiet eleifend dictum. Vestibulum ante ipsum primis in faucibus orci luctus et
          ultrices posuere cubilia curae; Phasellus vulputate pellentesque ante at euismod. Etiam ultrices urna tellus,
          vel consectetur eros suscipit non. In hac habitasse platea dictumst. Nam semper, mauris pretium accumsan
          scelerisque, nibh lectus dignissim felis, ut tempus dolor neque ut lacus. Maecenas dictum, libero id vulputate
          dictum, orci augue porttitor leo, eget interdum augue quam ac justo. Vivamus vestibulum id nisl a tempor.
          Donec malesuada sapien non libero efficitur facilisis. Morbi euismod libero quis velit sollicitudin, ac porta
          ligula porta. Aenean at blandit lacus, eu accumsan purus. Duis non dolor vehicula, placerat tellus a, vehicula
          dolor. Cras ac arcu porta magna sodales consectetur at id tortor. Nunc tempor augue vitae neque tristique, sit
          amet venenatis arcu convallis. Morbi volutpat magna eget volutpat auctor. Duis euismod dui at est imperdiet
          viverra. Phasellus sit amet auctor neque. Duis bibendum accumsan eleifend. Aliquam pellentesque maximus leo,
          id luctus erat dignissim vel. Phasellus metus dolor, ornare ut blandit tristique, faucibus sit amet dolor.
          Donec vitae diam et sapien bibendum tristique. Pellentesque ultricies dolor a efficitur luctus. Pellentesque
          iaculis ipsum id nibh hendrerit, at rhoncus augue venenatis. In ullamcorper diam mauris, sed aliquet lorem
          dictum condimentum. Sed euismod lobortis odio, id fringilla dui blandit posuere. Donec semper varius metus a
          lacinia. Morbi tempor non velit vel ultricies. Sed sed tellus velit. Etiam sollicitudin tellus a quam
          dignissim, nec vulputate nibh lobortis. Orci varius natoque penatibus et magnis dis parturient montes,
          nascetur ridiculus mus. In facilisis, sapien sit amet aliquam aliquet, metus urna ullamcorper nunc, vitae
          finibus metus quam a nisi. Cras aliquam purus et quam ultricies, eu iaculis lacus varius. Vivamus cursus
          malesuada erat tristique porta. Ut ut leo elit. Donec sed odio vehicula, ullamcorper nulla at, aliquet quam.
          Pellentesque magna magna, dapibus quis dapibus vitae, scelerisque eget tellus. Fusce placerat semper libero,
          non facilisis tellus mattis at. Vestibulum eget erat fermentum, molestie ex eu, maximus diam. Phasellus
          consectetur est nec nibh eleifend, sed sagittis tellus ultrices. Phasellus tincidunt egestas metus, ac
          vulputate mauris fermentum scelerisque. Nam consectetur vulputate pretium. Praesent sollicitudin purus erat,
          non venenatis lorem bibendum nec. Mauris faucibus est quis purus sagittis bibendum. Maecenas quis ligula
          lectus. Aenean quis tempor tortor. Vestibulum dapibus vitae nisi tincidunt rutrum. Phasellus tempus, quam ac
          aliquam imperdiet, felis mi mattis nisi, vel venenatis felis urna nec nisi. Mauris sed eleifend ligula, et
          faucibus enim. Praesent congue sollicitudin ornare. Donec eu tempus ante. Aliquam in consectetur elit, eu
          sagittis erat. Fusce tempor turpis urna, ac consequat risus rhoncus quis. Cras cursus massa porta posuere
          porttitor. Donec a sem quis purus ultrices auctor in nec ante. Lorem ipsum dolor sit amet, consectetur
          adipiscing elit. Nunc molestie sapien sit amet tellus venenatis, tempus euismod ex facilisis. Morbi at mauris
          non ante accumsan viverra eu condimentum risus. Aliquam erat volutpat. Mauris elit nibh, porta sed tincidunt
          et, lobortis non metus. Vestibulum nec vulputate nunc, at ultrices tortor. Cras sed nisi elementum, pretium
          mauris ut, viverra ex. Donec laoreet, lacus in vestibulum vestibulum, quam urna volutpat enim, eget interdum
          metus tellus a lorem. Suspendisse vitae purus eget magna feugiat sagittis. Suspendisse ipsum ipsum, mattis id
          posuere et, rutrum quis magna. Donec nec dolor at ante posuere lacinia. Mauris cursus felis nisi. Nulla
          fermentum urna in turpis lobortis fringilla. In interdum laoreet ipsum, in convallis ante porta finibus.
          Pellentesque dignissim diam sit amet nibh eleifend eleifend.{' '}
        </p>
        <Captcha />
      </main>
      <footer className="row-start-3 flex gap-6 flex-wrap items-center justify-center"></footer>
    </div>
  );
}
